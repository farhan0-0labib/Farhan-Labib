#include <string.h>
#include "config.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"
#include "esp_wifi.h"
#include "esp_event.h"
#include "esp_netif.h"
#include "esp_timer.h"
#include "esp_system.h"
#include "esp_attr.h"
#include "nvs_flash.h"
#include "esp_http_client.h"
#include "esp_crt_bundle.h"
#include "ping/ping_sock.h"
#include "lwip/sockets.h"
#include "lwip/netdb.h"
#include "cJSON.h"
#include "lwip/etharp.h"
#include "esp_netif_net_stack.h"
#include "driver/gpio.h"
#include "esp_chip_info.h"
#include "esp_flash.h"
#include "esp_heap_caps.h"
#include "esp_mac.h"
#include "esp_https_ota.h"
#include "esp_ota_ops.h"
#include "esp_adc/adc_oneshot.h"
#include "esp_rom_sys.h"
#include <math.h>

#define URL "https://fhfqytpubeixinrygmyi.supabase.co/rest/v1/rpc/nx_sync"
#define KEY "sb_publishable_01Bp2oqptmLLM8lXr_nQeQ_yzEmv2RQ"

#define FW_VERSION "1.6.0"
// Marker read by the Nexus upload page, so a file for the wrong board is refused before it is installed.
const char NX_MARK[] __attribute__((used)) = "NXID:" DEVICE_ID ";NXVER:" FW_VERSION ";";
static RTC_NOINIT_ATTR int64_t done_id;   // survives the restart
static esp_netif_t *sta;
#ifndef LED_GPIO
#define LED_GPIO 2          // most ESP32 DevKit boards; change in config.h if yours differs
#endif
static bool led, relay;
// Defaults: sensors on the Sentinel board, relay on the Controller board. Override in config.h.
#ifndef SENSORS
#define SENSORS IS_SENTINEL
#endif
#ifndef RELAY
#define RELAY (!IS_SENTINEL)
#endif
#ifndef DHT_GPIO
#define DHT_GPIO 4
#endif
#ifndef MQ2_GPIO
#define MQ2_GPIO 34
#endif
#ifndef MQ135_GPIO
#define MQ135_GPIO 35
#endif
#ifndef RELAY_GPIO
#define RELAY_GPIO 25
#endif
#ifndef RELAY_ACTIVE_LOW
#define RELAY_ACTIVE_LOW 1   // most 5V relay modules; if the relay clicks ON at boot, set 0
#endif
#define RELAY_MODE GPIO_MODE_OUTPUT   // push-pull; a 5V module needs a diode between IN and this pin (anode to IN, stripe to the pin)
static void relay_set(bool on) { relay = on; gpio_set_level(RELAY_GPIO, on ^ RELAY_ACTIVE_LOW); printf("relay %s: GPIO%d level %d\n", on ? "ON" : "OFF", RELAY_GPIO, on ^ RELAY_ACTIVE_LOW); }

#if SENSORS
static portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;
static int dht_wait(int lvl, int max_us) {
    int64_t t0 = esp_timer_get_time();
    while (gpio_get_level(DHT_GPIO) == lvl) if (esp_timer_get_time() - t0 > max_us) return -1;
    return (int)(esp_timer_get_time() - t0);
}
static bool dht_read(float *t, float *h) {
    uint8_t b[5] = {0};
    gpio_set_direction(DHT_GPIO, GPIO_MODE_OUTPUT);
    gpio_set_level(DHT_GPIO, 0); esp_rom_delay_us(2000);
    gpio_set_level(DHT_GPIO, 1); esp_rom_delay_us(30);
    gpio_set_direction(DHT_GPIO, GPIO_MODE_INPUT);
    portENTER_CRITICAL(&mux);
    bool ok = dht_wait(1, 100) >= 0 && dht_wait(0, 120) >= 0 && dht_wait(1, 120) >= 0;
    for (int i = 0; ok && i < 40; i++) {
        int hi;
        if (dht_wait(0, 100) < 0 || (hi = dht_wait(1, 120)) < 0) { ok = false; break; }
        b[i / 8] = (b[i / 8] << 1) | (hi > 48);
    }
    portEXIT_CRITICAL(&mux);
    if (!ok || ((b[0] + b[1] + b[2] + b[3]) & 0xff) != b[4]) return false;
    *h = ((b[0] << 8) | b[1]) / 10.0f;
    *t = (((b[2] & 0x7f) << 8) | b[3]) / 10.0f * ((b[2] & 0x80) ? -1 : 1);
    return true;
}
static adc_oneshot_unit_handle_t adc;
static int adc_avg(int gpio) {
    adc_unit_t u; adc_channel_t ch; int v, sum = 0;
    if (adc_oneshot_io_to_channel(gpio, &u, &ch) != ESP_OK) return -1;
    adc_oneshot_chan_cfg_t c = { .atten = ADC_ATTEN_DB_12, .bitwidth = ADC_BITWIDTH_DEFAULT };
    if (adc_oneshot_config_channel(adc, ch, &c) != ESP_OK) return -1;
    for (int i = 0; i < 16; i++) { if (adc_oneshot_read(adc, ch, &v) != ESP_OK) return -1; sum += v; }
    return sum / 16;
}
static double g_t, g_h; static bool g_dht; static int g_mq2 = -1, g_mq135 = -1;
static void sensors_init(void) {
    adc_oneshot_unit_init_cfg_t u = { .unit_id = ADC_UNIT_1 };
    adc_oneshot_new_unit(&u, &adc);
}
static void sensors_read(void) {   // called from the poll task only
    float t, h;
    if (dht_read(&t, &h)) { g_t = lround(t * 10) / 10.0; g_h = lround(h * 10) / 10.0; g_dht = true; }
    if (adc) { g_mq2 = adc_avg(MQ2_GPIO); g_mq135 = adc_avg(MQ135_GPIO); }
}
static void put_sensors(cJSON *d) {
    if (g_dht) { cJSON_AddNumberToObject(d, "temp", g_t); cJSON_AddNumberToObject(d, "hum", g_h); }
    if (g_mq2 >= 0) cJSON_AddNumberToObject(d, "mq2", g_mq2);
    if (g_mq135 >= 0) cJSON_AddNumberToObject(d, "mq135", g_mq135);
}
#endif
#ifndef BLINK_ON_CMD
#define BLINK_ON_CMD IS_SENTINEL   // this board's LED blinks when any dashboard command finishes
#endif
static volatile int64_t cloud_ok = 0, blink_until = 0;
static double last_ev = -1;
static void led_set(bool on) { led = on; }   // the requested state; the LED task decides what the pin shows
// LED: solid while the cloud is unreachable, blinks fast for 3 s when a command finishes, otherwise shows the requested state
static void led_task(void *arg) {
    for (;;) {
        int64_t now = esp_timer_get_time();
        int lvl;
        if (BLINK_ON_CMD && now < blink_until) lvl = (now / 100000) % 2;
        else if (!cloud_ok || now - cloud_ok > 12000000) lvl = 1;
        else lvl = led;
        gpio_set_level(LED_GPIO, lvl);
        vTaskDelay(pdMS_TO_TICKS(50));
    }
}

static void add_info(cJSON *d, const wifi_ap_record_t *ap) {
    esp_chip_info_t ci; esp_chip_info(&ci);
    uint32_t fl = 0; esp_flash_get_size(NULL, &fl);
    esp_netif_ip_info_t ip; esp_netif_get_ip_info(sta, &ip);
    uint8_t m[6]; esp_read_mac(m, ESP_MAC_WIFI_STA);
    char buf[18];
    cJSON_AddNumberToObject(d, "heap", esp_get_free_heap_size());
    cJSON_AddNumberToObject(d, "minheap", esp_get_minimum_free_heap_size());
    cJSON_AddNumberToObject(d, "block", heap_caps_get_largest_free_block(MALLOC_CAP_8BIT));
    cJSON_AddNumberToObject(d, "rst", esp_reset_reason());
    cJSON_AddNumberToObject(d, "rev", ci.revision);
    cJSON_AddNumberToObject(d, "cores", ci.cores);
    cJSON_AddNumberToObject(d, "cpu", CONFIG_ESP_DEFAULT_CPU_FREQ_MHZ);
    cJSON_AddNumberToObject(d, "flash", fl / 1048576);
    cJSON_AddNumberToObject(d, "ch", ap->primary);
    snprintf(buf, sizeof(buf), IPSTR, IP2STR(&ip.ip)); cJSON_AddStringToObject(d, "ip", buf);
    snprintf(buf, sizeof(buf), MACSTR, MAC2STR(m)); cJSON_AddStringToObject(d, "mac", buf);
    cJSON_AddStringToObject(d, "idf", IDF_VER);
    cJSON_AddBoolToObject(d, "led", led);
#if RELAY
    cJSON_AddBoolToObject(d, "relay", relay);
#endif
#if SENSORS
    put_sensors(d);
#endif
}

static void on_wifi(void *a, esp_event_base_t b, int32_t id, void *d) {
    if (id == WIFI_EVENT_STA_START || id == WIFI_EVENT_STA_DISCONNECTED) esp_wifi_connect();
}

#if IS_SENTINEL
typedef struct { SemaphoreHandle_t done; uint32_t ok, ms; } ping_t;
static void on_ok(esp_ping_handle_t h, void *arg) {
    ping_t *p = arg; uint32_t t;
    esp_ping_get_profile(h, ESP_PING_PROF_TIMEGAP, &t, sizeof(t));
    p->ok++; p->ms += t;
}
static void on_end(esp_ping_handle_t h, void *arg) { xSemaphoreGive(((ping_t *)arg)->done); }

static ping_t do_ping(uint32_t ip) {
    ping_t p = { .done = xSemaphoreCreateBinary() };
    esp_ping_config_t c = ESP_PING_DEFAULT_CONFIG();
    ip_addr_set_ip4_u32(&c.target_addr, ip);
    c.count = 5; c.interval_ms = 300;
    esp_ping_callbacks_t cb = { .cb_args = &p, .on_ping_success = on_ok, .on_ping_end = on_end };
    esp_ping_handle_t h;
    if (esp_ping_new_session(&c, &cb, &h) == ESP_OK) {
        esp_ping_start(h);
        xSemaphoreTake(p.done, portMAX_DELAY);
        esp_ping_delete_session(h);
    }
    vSemaphoreDelete(p.done);
    return p;
}

static bool tcp_up(const char *ip, int port) {
    struct sockaddr_in a = { .sin_family = AF_INET, .sin_port = htons(port), .sin_addr.s_addr = inet_addr(ip) };
    int s = socket(AF_INET, SOCK_STREAM, 0);
    if (s < 0) return false;
    fcntl(s, F_SETFL, O_NONBLOCK);
    connect(s, (struct sockaddr *)&a, sizeof(a));
    fd_set w; FD_ZERO(&w); FD_SET(s, &w);
    struct timeval tv = { .tv_sec = 2 };
    int err = -1; socklen_t len = sizeof(err);
    if (select(s + 1, NULL, &w, NULL, &tv) > 0) getsockopt(s, SOL_SOCKET, SO_ERROR, &err, &len);
    close(s);
    return err == 0;
}

// ARP scan of the local /24, in small batches (the ARP table is small)
typedef struct { struct netif *nif; uint32_t base; int from; bool read; cJSON *out; } arp_t;
static esp_err_t arp_step(void *arg) {
    arp_t *a = arg;
    for (int i = a->from; i < a->from + 5 && i < 255; i++) {
        ip4_addr_t ip = { .addr = a->base | htonl(i) };
        if (!a->read) { etharp_request(a->nif, &ip); continue; }
        struct eth_addr *m; const ip4_addr_t *f;
        if (etharp_find_addr(a->nif, &ip, &m, &f) < 0) continue;
        char mac[18], addr[16];
        snprintf(mac, sizeof(mac), "%02x:%02x:%02x:%02x:%02x:%02x", m->addr[0], m->addr[1], m->addr[2], m->addr[3], m->addr[4], m->addr[5]);
        ip4addr_ntoa_r(&ip, addr, sizeof(addr));
        const char *pair[] = { addr, mac };
        cJSON_AddItemToArray(a->out, cJSON_CreateStringArray(pair, 2));
    }
    return ESP_OK;
}
static void add_scan(cJSON *d) {
    esp_netif_ip_info_t ip; esp_netif_get_ip_info(sta, &ip);
    arp_t a = { .nif = esp_netif_get_netif_impl(sta), .base = ip.ip.addr & htonl(0xffffff00), .out = cJSON_AddArrayToObject(d, "scan") };
    for (a.from = 1; a.from < 255; a.from += 5) {
        a.read = false; esp_netif_tcpip_exec(arp_step, &a);
        vTaskDelay(pdMS_TO_TICKS(400));
        a.read = true; esp_netif_tcpip_exec(arp_step, &a);
    }
}

static void add_checks(cJSON *d) {
    esp_netif_ip_info_t ip; esp_netif_get_ip_info(sta, &ip);
    ping_t gw = do_ping(ip.gw.addr), net = do_ping(inet_addr("1.1.1.1"));
    struct addrinfo *res = NULL;
    bool dns = getaddrinfo("example.com", "443", NULL, &res) == 0;
    if (res) freeaddrinfo(res);
    cJSON_AddBoolToObject(d, "gateway", gw.ok > 0);
    cJSON_AddBoolToObject(d, "internet", net.ok > 0);
    cJSON_AddBoolToObject(d, "dns", dns);
    if (net.ok) cJSON_AddNumberToObject(d, "latency", net.ms / net.ok);
    cJSON_AddNumberToObject(d, "loss", (5 - (int)net.ok) * 20);
    static const struct { const char *name, *ip; int port; } t[] = TARGETS;
    cJSON *arr = cJSON_AddArrayToObject(d, "targets");
    for (int i = 0; i < sizeof(t) / sizeof(t[0]); i++) {
        cJSON *o = cJSON_CreateObject();
        cJSON_AddStringToObject(o, "name", t[i].name);
        cJSON_AddBoolToObject(o, "up", tcp_up(t[i].ip, t[i].port));
        cJSON_AddItemToArray(arr, o);
    }
}
#endif

#define BASE "https://fhfqytpubeixinrygmyi.supabase.co/rest/v1/rpc/"
static volatile int64_t last_ok;
typedef struct { esp_http_client_handle_t h; char out[1100]; } cli_t;
static esp_err_t evt(esp_http_client_event_t *e) {
    if (e->event_id == HTTP_EVENT_ON_DATA && e->user_data) {
        char *o = e->user_data; int n = strlen(o), c = e->data_len;
        if (n + c > 1099) c = 1099 - n;
        memcpy(o + n, e->data, c); o[n + c] = 0;
    }
    return ESP_OK;
}
// One HTTPS connection per task, kept open between calls (fast: no new TLS handshake)
static int post(cli_t *c, const char *fn, const char *body) {
    if (!c->h) {
        esp_http_client_config_t cfg = { .url = BASE "nx_poll", .method = HTTP_METHOD_POST, .event_handler = evt,
            .user_data = c->out, .crt_bundle_attach = esp_crt_bundle_attach, .timeout_ms = 8000, .keep_alive_enable = true };
        c->h = esp_http_client_init(&cfg);
        if (!c->h) return -1;
        esp_http_client_set_header(c->h, "apikey", KEY);
        esp_http_client_set_header(c->h, "Content-Type", "application/json");
    }
    char url[96]; snprintf(url, sizeof(url), BASE "%s", fn);
    c->out[0] = 0;
    esp_http_client_set_url(c->h, url);
    esp_http_client_set_post_field(c->h, body, strlen(body));
    esp_err_t e = esp_http_client_perform(c->h);
    int code = e == ESP_OK ? esp_http_client_get_status_code(c->h) : -1;
    if (e != ESP_OK) { esp_http_client_cleanup(c->h); c->h = NULL; }
    return code;
}

static cli_t sync_c, poll_c;
static bool sync_once(void) {
    wifi_ap_record_t ap;
    if (esp_wifi_sta_get_ap_info(&ap) != ESP_OK) return false;
    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "p_id", DEVICE_ID);
    cJSON_AddStringToObject(root, "p_key", DEVICE_KEY);
    cJSON *d = cJSON_AddObjectToObject(root, "p_data");
    cJSON_AddStringToObject(d, "fw", FW_VERSION);
    cJSON_AddNumberToObject(d, "rssi", ap.rssi);
    cJSON_AddNumberToObject(d, "uptime", esp_timer_get_time() / 1000000);
    add_info(d, &ap);
#if IS_SENTINEL
    add_checks(d);
    static int n;
    if (n++ % 5 == 0) add_scan(d);
#endif
    char *body = cJSON_PrintUnformatted(root); cJSON_Delete(root);
    int code = post(&sync_c, "nx_sync", body);
    free(body);
    if (sync_c.h) { esp_http_client_cleanup(sync_c.h); sync_c.h = NULL; }   // free the TLS memory between syncs
    printf("sync HTTP %d\n", code);
    return code == 200;
}

// Fast loop: heartbeat, live state, commands (runs separately so slow network scans never delay it)
static char poll_err[110];
// Downloads the new firmware over HTTPS into the other app slot. The bootloader rolls back by itself
// if the new version does not mark itself valid (see poll_task).
static bool ota_run(const char *url, char *err) {
    esp_http_client_config_t hc = { .url = url, .crt_bundle_attach = esp_crt_bundle_attach, .timeout_ms = 15000, .keep_alive_enable = true };
    esp_https_ota_config_t oc = { .http_config = &hc };
    esp_https_ota_handle_t h = NULL;
    esp_err_t e = esp_https_ota_begin(&oc, &h);
    if (e != ESP_OK) { snprintf(err, 100, "begin: %s", esp_err_to_name(e)); return false; }
    esp_app_desc_t d;
    if (esp_https_ota_get_img_desc(h, &d) != ESP_OK || strcmp(d.project_name, "nexus")) { esp_https_ota_abort(h); snprintf(err, 100, "not a Nexus image"); return false; }
    while ((e = esp_https_ota_perform(h)) == ESP_ERR_HTTPS_OTA_IN_PROGRESS) { }
    if (e != ESP_OK || !esp_https_ota_is_complete_data_received(h)) { esp_https_ota_abort(h); snprintf(err, 100, "download: %s", esp_err_to_name(e)); return false; }
    e = esp_https_ota_finish(h);
    if (e != ESP_OK) { snprintf(err, 100, "finish: %s", esp_err_to_name(e)); return false; }
    return true;
}

static void poll_task(void *arg) {
    int64_t last_sensor = 0;
    while (1) {
        wifi_ap_record_t ap;
        int wait = 1000;
        if (esp_wifi_sta_get_ap_info(&ap) == ESP_OK) {
            cJSON *r = cJSON_CreateObject();
            cJSON_AddStringToObject(r, "p_id", DEVICE_ID);
            cJSON_AddStringToObject(r, "p_key", DEVICE_KEY);
            cJSON_AddBoolToObject(r, "p_led", led);
#if RELAY
            cJSON_AddBoolToObject(r, "p_relay", relay);
#endif
            int64_t sent = done_id;
            if (sent) cJSON_AddNumberToObject(r, "p_done", sent);
            if (sent && poll_err[0]) cJSON_AddStringToObject(r, "p_err", poll_err);
#if SENSORS
            if (esp_timer_get_time() - last_sensor > 5000000) {
                sensors_read(); last_sensor = esp_timer_get_time();
                put_sensors(cJSON_AddObjectToObject(r, "p_s"));
            }
#endif
            char *body = cJSON_PrintUnformatted(r); cJSON_Delete(r);
            int code = post(&poll_c, "nx_poll", body);
            free(body);
            if (code == 200) {
                last_ok = esp_timer_get_time();
                cloud_ok = last_ok;
                if (done_id == sent) { done_id = 0; poll_err[0] = 0; }
                static bool vm;
                if (!vm) {   // the new firmware reached the cloud: keep it (otherwise the bootloader rolls back)
                    vm = true;
                    esp_ota_img_states_t st;
                    if (esp_ota_get_state_partition(esp_ota_get_running_partition(), &st) == ESP_OK && st == ESP_OTA_IMG_PENDING_VERIFY) esp_ota_mark_app_valid_cancel_rollback();
                }
                cJSON *j = cJSON_Parse(poll_c.out);
                cJSON *cmd = cJSON_GetObjectItem(j, "cmd"), *id = cJSON_GetObjectItem(j, "id");
                cJSON *ev = cJSON_GetObjectItem(j, "ev");   // time of the latest finished command, from the server
                if (cJSON_IsNumber(ev)) {
                    if (last_ev < 0) last_ev = ev->valuedouble;
                    else if (ev->valuedouble > last_ev) { last_ev = ev->valuedouble; blink_until = esp_timer_get_time() + 3000000; }
                }
                if (cJSON_IsString(cmd) && cJSON_IsNumber(id)) {
                    const char *t = cmd->valuestring;
                    done_id = (int64_t)id->valuedouble;
                    if (!strcmp(t, "restart")) esp_restart();
                    else if (!strcmp(t, "led_on") || !strcmp(t, "led_off")) { led_set(!strcmp(t, "led_on")); wait = 0; }
#if RELAY
                    else if (!strcmp(t, "relay_on") || !strcmp(t, "relay_off")) { relay_set(!strcmp(t, "relay_on")); wait = 0; }
#endif
                    else if (!strcmp(t, "ota")) {
                        cJSON *a = cJSON_GetObjectItem(j, "arg"), *u = a ? cJSON_GetObjectItem(a, "url") : NULL;
                        if (cJSON_IsString(u)) {
                            static char url[1000];
                            snprintf(url, sizeof(url), "%s", u->valuestring);
                            cJSON_Delete(j); j = NULL;
                            if (poll_c.h) { esp_http_client_cleanup(poll_c.h); poll_c.h = NULL; }
                            printf("OTA start\n");
                            if (ota_run(url, poll_err)) esp_restart();   // success is reported after the reboot
                        } else snprintf(poll_err, sizeof(poll_err), "no download link");
                        wait = 0;   // a failure is reported right away
                    }
                    else done_id = 0;
                }
                cJSON_Delete(j);
            } else wait = 4000;
        } else wait = 2000;
        vTaskDelay(pdMS_TO_TICKS(wait ? wait : 10));
    }
}

void app_main(void) {
    if (esp_reset_reason() != ESP_RST_SW) done_id = 0;
    gpio_reset_pin(LED_GPIO); gpio_set_direction(LED_GPIO, GPIO_MODE_OUTPUT); led_set(false); gpio_set_level(LED_GPIO, 1);   // lit until the cloud is reached
#if RELAY
    gpio_set_level(RELAY_GPIO, RELAY_ACTIVE_LOW); gpio_set_direction(RELAY_GPIO, RELAY_MODE); relay_set(false);   // always OFF after boot
    printf("relay ready: GPIO%d active_low=%d\n", RELAY_GPIO, RELAY_ACTIVE_LOW);
#endif
#if SENSORS
    sensors_init();
#endif
    ESP_ERROR_CHECK(nvs_flash_init());
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());
    sta = esp_netif_create_default_wifi_sta();
    wifi_init_config_t init = WIFI_INIT_CONFIG_DEFAULT();
    ESP_ERROR_CHECK(esp_wifi_init(&init));
    esp_event_handler_register(WIFI_EVENT, ESP_EVENT_ANY_ID, on_wifi, NULL);
    wifi_config_t w = { .sta = { .ssid = WIFI_SSID, .password = WIFI_PASS } };
    esp_wifi_set_mode(WIFI_MODE_STA);
    esp_wifi_set_config(WIFI_IF_STA, &w);
    ESP_ERROR_CHECK(esp_wifi_start());
    last_ok = esp_timer_get_time();
    xTaskCreate(led_task, "led", 2048, NULL, 3, NULL);
    xTaskCreate(poll_task, "poll", 12288, NULL, 5, NULL);
    while (1) {
        int wait = sync_once() ? (IS_SENTINEL ? 60000 : 15000) : 5000;
        if (esp_timer_get_time() - last_ok > 600000000LL && !done_id) esp_restart();   // nothing worked for 10 min
        vTaskDelay(pdMS_TO_TICKS(wait));
    }
}

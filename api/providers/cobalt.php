<?php
declare(strict_types=1);

function curlGet(string $url, array $headers = [], int $timeout = 8) {
    if (!function_exists('curl_init')) {
        return @file_get_contents($url, false, stream_context_create([
            'http' => ['method' => 'GET', 'header' => implode("\r\n", $headers), 'timeout' => $timeout],
        ]));
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_CONNECTTIMEOUT => min($timeout, 8),
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 3,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_ENCODING => 'gzip',
    ]);
    if ($headers) {
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    }
    $out = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($code && ($code < 200 || $code >= 300)) {
        return false;
    }
    return ($out !== false && $out !== '') ? $out : false;
}

function curlPost(string $url, string $body, array $headers = [], int $timeout = 12) {
    if (!function_exists('curl_init')) {
        return false;
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $body,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_CONNECTTIMEOUT => min($timeout, 8),
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_ENCODING => 'gzip',
    ]);
    if ($headers) {
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    }
    $out = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($code && ($code < 200 || $code >= 300)) {
        return false;
    }
    return ($out !== false && $out !== '') ? $out : false;
}

function cobaltHealthCheck(array $config, bool $force = false): array {
    $file = $config['health_check_file'];
    $ttl = $config['health_check_ttl_seconds'];
    if (!$force && is_file($file)) {
        $raw = @file_get_contents($file);
        $cached = $raw ? json_decode($raw, true) : null;
        if (is_array($cached) && isset($cached['checkedAt']) && (time() - (int) $cached['checkedAt']) < $ttl) {
            return $cached;
        }
    }

    $resp = curlGet('https://api.cobalt.tools/', ['Accept: application/json'], 5);
    $healthy = $resp !== false;
    $out = [
        'healthy' => $healthy,
        'checkedAt' => time(),
    ];
    @file_put_contents($file, json_encode($out));
    if (!$healthy) {
        rLog('WARN', 'cobalt_health_unreachable');
    }
    return $out;
}

function requestCobalt(string $videoUrl, string $format, string $quality): array {
    $audioBitrateMap = ['320' => '320', '192' => '256', '128' => '128'];
    $videoQualityMap = ['360' => '360', '480' => '480', '720' => '720', '1080' => '1080'];
    $body = json_encode([
        'url' => $videoUrl,
        'downloadMode' => ($format === 'mp3') ? 'audio' : 'auto',
        'audioFormat' => 'mp3',
        'audioBitrate' => $audioBitrateMap[$quality] ?? '320',
        'youtubeVideoCodec' => 'h264',
        'videoQuality' => $videoQualityMap[$quality] ?? '720',
    ]);
    $response = curlPost('https://api.cobalt.tools/', $body, [
        'Content-Type: application/json',
        'Accept: application/json',
        'Origin: https://cobalt.tools',
        'User-Agent: Mozilla/5.0',
    ], 18);
    if (!$response || !is_string($response)) {
        return [];
    }
    $d = json_decode($response, true);
    if (!is_array($d)) {
        return [];
    }
    if (in_array($d['status'] ?? '', ['stream', 'redirect', 'tunnel'], true) && !empty($d['url'])) {
        return ['url' => $d['url'], 'provider' => 'cobalt'];
    }
    if (($d['status'] ?? '') === 'picker' && !empty($d['picker'][0]['url'])) {
        return ['url' => $d['picker'][0]['url'], 'provider' => 'cobalt'];
    }
    if (!empty($d['url'])) {
        return ['url' => $d['url'], 'provider' => 'cobalt'];
    }
    return [];
}

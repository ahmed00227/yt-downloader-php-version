<?php
declare(strict_types=1);

function loadDownloadCache(array $config): array {
    $raw = is_file($config['cache_file']) ? @file_get_contents($config['cache_file']) : '';
    $decoded = $raw ? json_decode($raw, true) : [];
    return is_array($decoded) ? $decoded : [];
}

function saveDownloadCache(array $config, array $cache): void {
    @file_put_contents($config['cache_file'], json_encode($cache));
}

function cacheKey(string $videoId, string $format, string $quality): string {
    return md5($videoId . ':' . $format . ':' . $quality);
}

function handleDownload(array $config): void {
    $videoId = trim($_GET['id'] ?? '');
    $format = trim($_GET['format'] ?? 'mp3');
    $quality = trim($_GET['quality'] ?? '720');
    if (!isValidVideoId($videoId)) {
        jsonOut(['error' => 'Please enter a valid YouTube URL.', 'code' => 'UNSUPPORTED_URL'], 400);
    }
    if (!in_array($format, ['mp3', 'mp4'], true)) {
        jsonOut(['error' => 'Unsupported format.', 'code' => 'UNSUPPORTED_FORMAT'], 400);
    }
    $validQualities = ['128', '192', '320', '360', '480', '720', '1080'];
    if (!in_array($quality, $validQualities, true)) {
        $quality = $format === 'mp3' ? '320' : '720';
    }

    $cache = loadDownloadCache($config);
    $key = cacheKey($videoId, $format, $quality);
    $entry = $cache[$key] ?? null;
    if (is_array($entry) && (($entry['expiresAt'] ?? 0) > time()) && !empty($entry['url'])) {
        $cachedUrl = (string) $entry['url'];
        if (str_starts_with($cachedUrl, 'http://') || str_starts_with($cachedUrl, 'https://')) {
            $parts = parse_url($cachedUrl);
            $path = $parts['path'] ?? '';
            $query = isset($parts['query']) ? ('?' . $parts['query']) : '';
            if ($path !== '') {
                $cachedUrl = $path . $query;
            }
        }
        jsonOut(['success' => true, 'url' => $cachedUrl, 'cached' => true]);
    }

    $videoUrl = 'https://www.youtube.com/watch?v=' . $videoId;
    $health = cobaltHealthCheck($config);
    $preferYtDlp = !$health['healthy'];

    $result = [];
    if (!$preferYtDlp) {
        $result = requestCobalt($videoUrl, $format, $quality);
    }
    if (empty($result['url']) && empty($result['localToken'])) {
        $result = requestYtDlp($videoId, $format, $quality, $config);
    }
    if (empty($result)) {
        jsonOut(['error' => 'Our download service is temporarily unavailable. Try again shortly.', 'code' => 'PROVIDER_OUTAGE'], 503);
    }

    if (!empty($result['localToken'])) {
        $localUrl = '/api/index.php?action=file&token=' . rawurlencode($result['localToken']);
        $result['url'] = $localUrl;
    }

    $cache[$key] = [
        'url' => $result['url'],
        'provider' => $result['provider'] ?? 'unknown',
        'expiresAt' => time() + $config['cache_ttl_seconds'],
    ];
    saveDownloadCache($config, $cache);

    jsonOut(['success' => true, 'url' => $result['url'], 'provider' => $result['provider'] ?? 'unknown', 'cached' => false]);
}

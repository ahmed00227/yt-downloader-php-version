<?php
declare(strict_types=1);

function buildProxyUrl(string $url, string $id, string $ext, array $config): string {
    $sig = substr(hash_hmac('sha256', $url, $config['proxy_secret']), 0, 16);
    return 'api/index.php?action=proxy'
        . '&url=' . rawurlencode($url)
        . '&name=' . rawurlencode('rapidyt-' . $id)
        . '&ext=' . rawurlencode($ext)
        . '&sig=' . $sig;
}

function handleProxy(array $config): void {
    $url = trim($_GET['url'] ?? '');
    if ($url === '') {
        http_response_code(400);
        exit;
    }
    $sig = $_GET['sig'] ?? '';
    $expected = substr(hash_hmac('sha256', $url, $config['proxy_secret']), 0, 16);
    if (!hash_equals($expected, $sig)) {
        http_response_code(403);
        exit;
    }
    if (!preg_match('#^https://[a-z0-9.-]+\.(googlevideo\.com|youtube\.com|ytimg\.com)/#i', $url)) {
        http_response_code(403);
        exit;
    }
    $name = preg_replace('/[^a-zA-Z0-9_-]/', '-', substr($_GET['name'] ?? 'file', 0, 100));
    $ext = in_array($_GET['ext'] ?? '', ['mp3', 'mp4', 'm4a', 'webm'], true) ? $_GET['ext'] : 'mp4';
    $mimeMap = ['mp3' => 'audio/mpeg', 'mp4' => 'video/mp4', 'm4a' => 'audio/mp4', 'webm' => 'video/webm'];
    header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
    header('Content-Disposition: attachment; filename="' . $name . '.' . $ext . '"');
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => false,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 5,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_TIMEOUT => 120,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_HTTPHEADER => ['Referer: https://www.youtube.com/', 'User-Agent: Mozilla/5.0'],
        CURLOPT_WRITEFUNCTION => static function ($ch, $data): int {
            echo $data;
            flush();
            return strlen($data);
        },
    ]);
    curl_exec($ch);
    curl_close($ch);
    exit;
}

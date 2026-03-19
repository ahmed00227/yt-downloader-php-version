<?php
declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);
set_time_limit(120);

function loadEnvFile(string $path): void {
    if (!is_file($path) || !is_readable($path)) {
        return;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        $parts = explode('=', $line, 2);
        if (count($parts) !== 2) {
            continue;
        }
        $key = trim($parts[0]);
        $value = trim($parts[1]);
        if ($key === '') {
            continue;
        }
        if ((str_starts_with($value, '"') && str_ends_with($value, '"')) || (str_starts_with($value, "'") && str_ends_with($value, "'"))) {
            $value = substr($value, 1, -1);
        }
        if (getenv($key) === false) {
            putenv($key . '=' . $value);
            $_ENV[$key] = $value;
            $_SERVER[$key] = $value;
        }
    }
}

loadEnvFile(__DIR__ . '/.env');

function getConfig(): array {
    $proxySecret = getenv('PROXY_SECRET');
    if (!$proxySecret) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => 'Server misconfiguration: PROXY_SECRET not set', 'code' => 'SERVER_MISCONFIG']);
        exit;
    }

    $baseDir = __DIR__;
    $cacheDir = $baseDir . '/storage/cache';
    $downloadDir = $baseDir . '/storage/downloads';
    if (!is_dir($cacheDir)) {
        @mkdir($cacheDir, 0775, true);
    }
    if (!is_dir($downloadDir)) {
        @mkdir($downloadDir, 0775, true);
    }

    return [
        'proxy_secret' => $proxySecret,
        'allowed_origins' => ['https://rapidyt.com', 'https://www.rapidyt.com'],
        'cache_ttl_seconds' => 7200,
        'cache_file' => $cacheDir . '/download_links.json',
        'rate_limit_per_minute' => 30,
        'health_check_file' => $cacheDir . '/provider_health.json',
        'health_check_ttl_seconds' => 300,
        'download_dir' => $downloadDir,
        'yt_dlp_bin' => getenv('YT_DLP_BIN') ?: 'yt-dlp',
        'ffmpeg_bin' => getenv('FFMPEG_BIN') ?: 'ffmpeg',
        'app_base_url' => getenv('APP_BASE_URL') ?: '',
    ];
}

function rLog(string $level, string $msg, array $ctx = []): void {
    $line = date('Y-m-d H:i:s') . " [RYT:$level] $msg";
    if ($ctx) {
        $line .= ' ' . json_encode($ctx, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
    error_log($line);
}

function jsonOut(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function isValidVideoId(string $id): bool {
    return (bool) preg_match('/^[a-zA-Z0-9_-]{11}$/', $id);
}

function corsHeaders(array $config): void {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (in_array($origin, $config['allowed_origins'], true)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Vary: Origin');
    } else {
        header('Access-Control-Allow-Origin: *');
    }
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
}

function rateLimit(string $action, array $config): void {
    if (in_array($action, ['ping', 'progress', 'file'], true)) {
        return;
    }
    session_start();
    $_SESSION['requests'] = ($_SESSION['requests'] ?? 0) + 1;
    $_SESSION['window'] = $_SESSION['window'] ?? time();
    if (time() - $_SESSION['window'] > 60) {
        $_SESSION['requests'] = 1;
        $_SESSION['window'] = time();
    }
    $overLimit = $_SESSION['requests'] > $config['rate_limit_per_minute'];
    session_write_close();
    if ($overLimit) {
        jsonOut([
            'error' => 'Too many requests. Please wait a moment and try again.',
            'code' => 'RATE_LIMITED',
        ], 429);
    }
}

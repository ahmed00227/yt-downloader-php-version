<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/providers/cobalt.php';
require_once __DIR__ . '/providers/ytdlp.php';
require_once __DIR__ . '/info.php';
require_once __DIR__ . '/download.php';
require_once __DIR__ . '/proxy.php';

$config = getConfig();
corsHeaders($config);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$action = trim($_GET['action'] ?? '');
rateLimit($action, $config);
runStorageCleanupIfDue($config);

match ($action) {
    'ping' => jsonOut(['ok' => true, 'php' => PHP_VERSION]),
    'info' => handleInfo($config),
    'download' => handleDownload($config),
    'proxy' => handleProxy($config),
    'file' => serveGeneratedFile(trim($_GET['token'] ?? ''), $config),
    default => jsonOut(['error' => 'Unknown action', 'code' => 'UNKNOWN_ACTION'], 400),
};

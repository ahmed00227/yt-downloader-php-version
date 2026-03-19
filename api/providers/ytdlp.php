<?php
declare(strict_types=1);

function shellExecSafe(string $cmd): array {
    $output = [];
    $code = 1;
    @exec($cmd . ' 2>&1', $output, $code);
    return ['code' => $code, 'output' => implode("\n", $output)];
}

function requestYtDlp(string $videoId, string $format, string $quality, array $config): array {
    $videoUrl = 'https://www.youtube.com/watch?v=' . $videoId;
    $bin = escapeshellcmd($config['yt_dlp_bin']);
    $dlDir = $config['download_dir'];
    $idSafe = preg_replace('/[^a-zA-Z0-9_-]/', '', $videoId);
    $token = bin2hex(random_bytes(12));

    if ($format === 'mp4') {
        $fmtMap = [
            '360' => 'bestvideo[height<=360]+bestaudio/best[height<=360]',
            '480' => 'bestvideo[height<=480]+bestaudio/best[height<=480]',
            '720' => 'bestvideo[height<=720]+bestaudio/best[height<=720]',
            '1080' => 'bestvideo[height<=1080]+bestaudio/best[height<=1080]',
        ];
        $fmt = $fmtMap[$quality] ?? $fmtMap['720'];
        $targetBase = $dlDir . '/' . $idSafe . '-' . $token;
        $cmd = sprintf(
            '%s -f %s --merge-output-format mp4 --no-playlist -o %s %s',
            $bin,
            escapeshellarg($fmt),
            escapeshellarg($targetBase . '.%(ext)s'),
            escapeshellarg($videoUrl)
        );
    } else {
        $targetBase = $dlDir . '/' . $idSafe . '-' . $token;
        $cmd = sprintf(
            '%s --extract-audio --audio-format mp3 --audio-quality 0 --no-playlist -o %s %s',
            $bin,
            escapeshellarg($targetBase . '.%(ext)s'),
            escapeshellarg($videoUrl)
        );
    }

    $run = shellExecSafe($cmd);
    if ($run['code'] !== 0) {
        rLog('WARN', 'ytdlp_failed', ['videoId' => $videoId, 'output' => substr($run['output'], 0, 500)]);
        return [];
    }

    $pattern = $targetBase . '.*';
    $matches = glob($pattern);
    if (!$matches) {
        return [];
    }
    $file = $matches[0];
    $metaFile = $dlDir . '/index.json';
    $metaRaw = is_file($metaFile) ? @file_get_contents($metaFile) : '';
    $meta = $metaRaw ? json_decode($metaRaw, true) : [];
    if (!is_array($meta)) {
        $meta = [];
    }
    $meta[$token] = [
        'path' => $file,
        'name' => 'rapidyt-' . $videoId . '.' . pathinfo($file, PATHINFO_EXTENSION),
        'expiresAt' => time() + (int) ($config['cleanup_ttl_seconds'] ?? 43200),
    ];
    @file_put_contents($metaFile, json_encode($meta));
    return ['localToken' => $token, 'provider' => 'ytdlp'];
}

function serveGeneratedFile(string $token, array $config): void {
    $metaFile = $config['download_dir'] . '/index.json';
    $raw = is_file($metaFile) ? @file_get_contents($metaFile) : '';
    $meta = $raw ? json_decode($raw, true) : [];
    if (!is_array($meta) || empty($meta[$token])) {
        http_response_code(404);
        exit;
    }
    $entry = $meta[$token];
    if (($entry['expiresAt'] ?? 0) < time() || empty($entry['path']) || !is_file($entry['path'])) {
        http_response_code(404);
        exit;
    }
    $file = $entry['path'];
    $name = $entry['name'] ?? basename($file);
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    $mime = $ext === 'mp3' ? 'audio/mpeg' : 'video/mp4';
    header('Content-Type: ' . $mime);
    header('Content-Disposition: attachment; filename="' . preg_replace('/[^a-zA-Z0-9._-]/', '-', $name) . '"');
    header('Content-Length: ' . filesize($file));
    readfile($file);
    exit;
}

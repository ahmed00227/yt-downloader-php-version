<?php
declare(strict_types=1);

function handleInfo(array $config): void {
    $id = trim($_GET['id'] ?? '');
    if (!isValidVideoId($id)) {
        jsonOut(['error' => 'Please enter a valid YouTube URL.', 'code' => 'UNSUPPORTED_URL'], 400);
    }

    $oembed = fetchOEmbed($id);
    $extra = fetchYouTubeMeta($id);
    $merged = array_merge($oembed, $extra, ['id' => $id]);

    if (!empty($merged['title'])) {
        jsonOut($merged);
    }

    if (empty($oembed['title']) && empty($extra['title'])) {
        jsonOut([
            'error' => 'Our metadata provider is temporarily unavailable. Try again shortly.',
            'code' => 'PROVIDER_OUTAGE',
        ], 503);
    }

    jsonOut(['error' => 'This video is unavailable or private.', 'code' => 'VIDEO_UNAVAILABLE'], 404);
}

function fetchOEmbed(string $id): array {
    $url = 'https://www.youtube.com/oembed?url=' . urlencode("https://www.youtube.com/watch?v={$id}") . '&format=json';
    $json = curlGet($url, ['User-Agent: Mozilla/5.0'], 8);
    $d = ($json && is_string($json)) ? json_decode($json, true) : [];
    return [
        'title' => $d['title'] ?? '',
        'channel' => $d['author_name'] ?? '',
        'thumbnail' => "https://img.youtube.com/vi/{$id}/hqdefault.jpg",
    ];
}

function fetchYouTubeMeta(string $id): array {
    $html = curlGet("https://www.youtube.com/watch?v={$id}", [
        'User-Agent: Mozilla/5.0',
        'Accept-Language: en-US,en;q=0.9',
    ], 8);
    if (!$html || !is_string($html)) {
        return [];
    }
    $data = [];
    if (preg_match('/"title":"([^"]+)"/', $html, $m)) {
        $data['title'] = html_entity_decode(stripslashes($m[1]), ENT_QUOTES | ENT_HTML5);
    } elseif (preg_match('/<meta property="og:title" content="([^"]+)"/i', $html, $m)) {
        $data['title'] = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5);
    }
    if (preg_match('/"ownerChannelName":"([^"]+)"/', $html, $m)) {
        $data['channel'] = html_entity_decode(stripslashes($m[1]), ENT_QUOTES | ENT_HTML5);
    }
    if (preg_match('/"viewCount":"(\d+)"/', $html, $m)) {
        $data['views'] = $m[1];
    }
    if (preg_match('/"lengthSeconds":"(\d+)"/', $html, $m)) {
        $data['duration'] = (int) $m[1];
    }
    if (preg_match('/"publishDate":"([^"]+)"/', $html, $m)) {
        $data['published'] = $m[1];
    }
    return $data;
}

<?php

return [
    'built_assets' => (bool) env('WORKSPACE_BUILT_ASSETS', false),
    'live' => (bool) env('WORKSPACE_LIVE_MAIL', false),
    'hosts' => array_filter(array_map('trim', explode(',', env('WORKSPACE_MAIL_HOSTS', 'smtp.hostinger.com,imap.hostinger.com')))),
    'provider_limit' => (int) env('WORKSPACE_PROVIDER_HOURLY', 30),
    'late_minutes' => (int) env('WORKSPACE_LATE_MINUTES', 30),
    'ai' => (bool) env('WORKSPACE_AI', false),
];

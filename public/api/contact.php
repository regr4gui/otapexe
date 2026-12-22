<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function respond(int $status, array $payload): never {
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['error' => 'Method not allowed.']);
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$allowedOrigins = array_filter([
    'https://otapexe.com',
    'https://www.otapexe.com',
    $host !== '' ? 'https://' . $host : '',
    $host !== '' ? 'http://' . $host : '',
]);
if ($origin !== '' && !in_array($origin, $allowedOrigins, true)) {
    respond(403, ['error' => 'Request not allowed.']);
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($contentType, 'application/json') === false) {
    respond(415, ['error' => 'Invalid request.']);
}

$contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > 24000) {
    respond(413, ['error' => 'Message too large.']);
}

$rawBody = file_get_contents('php://input');
if ($rawBody === false || strlen($rawBody) > 24000) {
    respond(413, ['error' => 'Message too large.']);
}

$input = json_decode($rawBody, true);
if (!is_array($input)) {
    respond(400, ['error' => 'Invalid request.']);
}

$website = is_string($input['website'] ?? null) ? trim($input['website']) : '';
if ($website !== '') {
    respond(200, ['success' => true]);
}

$subjectLabels = [
    'outsourcing' => 'Outsourcing',
    'contract-management' => 'Contract Management',
    'management-consulting' => 'Management Consulting',
    'general' => 'General enquiry',
];

$name = is_string($input['name'] ?? null) ? trim($input['name']) : '';
$email = is_string($input['email'] ?? null) ? trim($input['email']) : '';
$company = is_string($input['company'] ?? null) ? trim($input['company']) : '';
$subject = is_string($input['subject'] ?? null) ? trim($input['subject']) : '';
$message = is_string($input['message'] ?? null) ? trim($input['message']) : '';

$len = static fn(string $s): int => function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);

if (
    $len($name) < 2 || $len($name) > 120 ||
    $len($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    $len($company) < 2 || $len($company) > 160 ||
    !array_key_exists($subject, $subjectLabels) ||
    $len($message) < 20 || $len($message) > 5000
) {
    respond(400, ['error' => 'Please check your message details.']);
}

// Load RESEND_API_KEY and CONTACT_FROM_EMAIL from env or ../.otapexe.env (outside www)
$loadEnvFile = static function (string $path): array {
    $vars = [];
    if (!is_file($path) || !is_readable($path)) {
        return $vars;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return $vars;
    }
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }
        [$k, $v] = explode('=', $line, 2);
        $k = trim($k);
        $v = trim($v);
        if ((str_starts_with($v, '"') && str_ends_with($v, '"')) || (str_starts_with($v, "'") && str_ends_with($v, "'"))) {
            $v = substr($v, 1, -1);
        }
        $vars[$k] = $v;
    }
    return $vars;
};

$envVars = [];
$candidatePaths = array_unique(array_filter([
    dirname(__DIR__, 2) . '/.otapexe.env',
    isset($_SERVER['DOCUMENT_ROOT']) ? dirname((string) $_SERVER['DOCUMENT_ROOT']) . '/.otapexe.env' : '',
]));
foreach ($candidatePaths as $path) {
    $envVars = $loadEnvFile($path);
    if (!empty($envVars)) {
        break;
    }
}

$apiKey = getenv('RESEND_API_KEY') ?: ($envVars['RESEND_API_KEY'] ?? '');
$fromEmail = getenv('CONTACT_FROM_EMAIL') ?: ($envVars['CONTACT_FROM_EMAIL'] ?? '');

if ($apiKey === '' || $fromEmail === '') {
    respond(503, ['error' => 'Email delivery is currently unavailable. Please email us directly.']);
}

$payload = json_encode([
    'from' => $fromEmail,
    'to' => ['info@otapexe.com'],
    'reply_to' => $email,
    'subject' => 'Website enquiry: ' . $subjectLabels[$subject],
    'text' => "Name: {$name}\nEmail: {$email}\nCompany: {$company}\nSubject: {$subjectLabels[$subject]}\n\n{$message}",
]);

$ch = curl_init('https://api.resend.com/emails');
if ($ch === false) {
    respond(502, ['error' => 'Email delivery is temporarily unavailable.']);
}

curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
    ],
    CURLOPT_POSTFIELDS => $payload,
]);

$responseBody = curl_exec($ch);
$httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($responseBody === false || $httpCode < 200 || $httpCode >= 300) {
    respond(502, ['error' => 'Unable to deliver your message. Please try again.']);
}

$result = json_decode($responseBody, true);
if (!is_array($result) || !is_string($result['id'] ?? null)) {
    respond(502, ['error' => 'Unable to confirm delivery.']);
}

respond(200, ['success' => true]);

<?php
require_once 'config.php';

sendJsonResponse([
    'success' => true,
    'message' => 'API is working!',
    'timestamp' => date('Y-m-d H:i:s'),
    'data' => ['test' => 'This is JSON response']
]);
?>
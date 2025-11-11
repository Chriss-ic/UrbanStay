<?php
// backend/auth.php
require_once 'config.php';

// Get the request method
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid JSON input'], 400);
    }
    
    $action = $input['action'] ?? '';
    
    if ($action === 'register') {
        handleRegistration($input);
    } elseif ($action === 'login') {
        handleLogin($input);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Invalid action'], 400);
    }
} else {
    sendJsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}

function handleRegistration($data) {
    global $pdo;
    
    // Validate required fields
    $required = ['name', 'email', 'password', 'user_type'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            sendJsonResponse(['success' => false, 'error' => "Missing required field: $field"], 400);
        }
    }
    
    $email = filter_var($data['email'], FILTER_VALIDATE_EMAIL);
    if (!$email) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid email format'], 400);
    }
    
    // Hash password
    $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);
    $name = trim($data['name']);
    $phone = $data['phone'] ?? '';
    $user_type = in_array($data['user_type'], ['student', 'landlord']) ? $data['user_type'] : 'student';
    
    try {
        $sql = "INSERT INTO users (email, password, name, phone, user_type) VALUES (?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$email, $passwordHash, $name, $phone, $user_type]);
        
        sendJsonResponse([
            'success' => true, 
            'message' => 'User registered successfully',
            'user_id' => $pdo->lastInsertId()
        ]);
        
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            sendJsonResponse(['success' => false, 'error' => 'Email already exists'], 409);
        } else {
            sendJsonResponse(['success' => false, 'error' => 'Registration failed: ' . $e->getMessage()], 500);
        }
    }
}

function handleLogin($data) {
    global $pdo;
    
    if (empty($data['email']) || empty($data['password'])) {
        sendJsonResponse(['success' => false, 'error' => 'Email and password are required'], 400);
    }
    
    $email = $data['email'];
    $password = $data['password'];
    
    try {
        $sql = "SELECT id, email, password, name, phone, user_type, created_at FROM users WHERE email = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if ($user && password_verify($password, $user['password'])) {
            // Remove password from response
            unset($user['password']);
            
            sendJsonResponse([
                'success' => true,
                'message' => 'Login successful',
                'user' => $user
            ]);
        } else {
            sendJsonResponse(['success' => false, 'error' => 'Invalid email or password'], 401);
        }
        
    } catch (PDOException $e) {
        sendJsonResponse(['success' => false, 'error' => 'Login failed: ' . $e->getMessage()], 500);
    }
}
?>
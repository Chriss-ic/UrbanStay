<?php
// backend/test_connection.php
require_once 'config.php';

try {
    // Test database connection
    $stmt = $pdo->query("SELECT 1 as test");
    $result = $stmt->fetch();
    
    // Test users table
    $stmt = $pdo->query("SELECT COUNT(*) as user_count FROM users");
    $userCount = $stmt->fetch()['user_count'];
    
    // Test listings table
    $stmt = $pdo->query("SELECT COUNT(*) as listing_count FROM listings");
    $listingCount = $stmt->fetch()['listing_count'];
    
    echo json_encode([
        'success' => true,
        'message' => 'Database connection successful',
        'database' => [
            'connection' => 'OK',
            'users_count' => $userCount,
            'listings_count' => $listingCount
        ]
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Database connection failed: ' . $e->getMessage()
    ]);
}
?>
<?php
require_once 'config.php';

// Remove any output buffering
while (ob_get_level()) ob_end_clean();

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            handleGetListings();
            break;
        case 'POST':
            handlePostListing();
            break;
        default:
            sendJsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }
} catch (Exception $e) {
    sendJsonResponse(['success' => false, 'error' => 'Server error: ' . $e->getMessage()], 500);
}

function handleGetListings() {
    global $pdo;
    
    // Build query with filters
    $filters = [];
    $sql = "SELECT l.*, 
                   u.name as landlord_name,
                   (SELECT GROUP_CONCAT(image_path) FROM listing_images WHERE listing_id = l.id) as images
            FROM listings l 
            LEFT JOIN users u ON l.user_id = u.id
            WHERE 1=1";
    
    // Apply filters
    if (isset($_GET['type']) && !empty($_GET['type'])) {
        $sql .= " AND l.type = ?";
        $filters[] = $_GET['type'];
    }
    
    if (isset($_GET['max_price']) && !empty($_GET['max_price'])) {
        $sql .= " AND l.price <= ?";
        $filters[] = floatval($_GET['max_price']);
    }
    
    if (isset($_GET['available_from']) && !empty($_GET['available_from'])) {
        $sql .= " AND l.available_from >= ?";
        $filters[] = $_GET['available_from'];
    }
    
    if (isset($_GET['search']) && !empty($_GET['search'])) {
        $sql .= " AND (l.title LIKE ? OR l.description LIKE ? OR l.address LIKE ?)";
        $searchTerm = "%" . $_GET['search'] . "%";
        $filters[] = $searchTerm;
        $filters[] = $searchTerm;
        $filters[] = $searchTerm;
    }
    
    $sql .= " ORDER BY l.created_at DESC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($filters);
    $listings = $stmt->fetchAll();
    
    // Process listings data
    foreach ($listings as &$listing) {
        // Process images
        $listing['images'] = $listing['images'] ? explode(',', $listing['images']) : [];
        
        // Process amenities JSON
        $listing['amenities'] = json_decode($listing['amenities'] ?? '[]', true) ?: [];
        
        // Format price as float
        $listing['price'] = floatval($listing['price']);
    }
    
    sendJsonResponse([
        'success' => true,
        'count' => count($listings),
        'listings' => $listings
    ]);
}

function handlePostListing() {
    global $pdo;
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid JSON input'], 400);
    }
    
    // Validate required fields
    $required = ['title', 'description', 'price', 'type', 'address', 'available_from', 'contact_email'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            sendJsonResponse(['success' => false, 'error' => "Missing required field: $field"], 400);
        }
    }
    
    $pdo->beginTransaction();
    
    try {
        // Insert listing
        $sql = "INSERT INTO listings (title, description, price, type, address, amenities, available_from, contact_email, contact_phone, user_id) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            trim($input['title']),
            trim($input['description']),
            floatval($input['price']),
            $input['type'],
            trim($input['address']),
            json_encode($input['amenities'] ?? []),
            $input['available_from'],
            $input['contact_email'],
            $input['contact_phone'] ?? '',
            $input['user_id'] ?? null
        ]);
        
        $listingId = $pdo->lastInsertId();
        
        // Handle images
        if (isset($input['images']) && is_array($input['images'])) {
            $imageSql = "INSERT INTO listing_images (listing_id, image_path, is_primary) VALUES (?, ?, ?)";
            $imageStmt = $pdo->prepare($imageSql);
            
            foreach ($input['images'] as $index => $imageData) {
                $imageStmt->execute([$listingId, $imageData, $index === 0]);
            }
        }
        
        $pdo->commit();
        
        sendJsonResponse([
            'success' => true,
            'message' => 'Listing created successfully',
            'listing_id' => $listingId
        ]);
        
    } catch (Exception $e) {
        $pdo->rollBack();
        sendJsonResponse(['success' => false, 'error' => 'Failed to create listing: ' . $e->getMessage()], 500);
    }
}
?>
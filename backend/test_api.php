<?php
// backend/test_api.php

// Test the API endpoints
$base_url = 'http://localhost/campus_housing/backend';

echo "Testing Campus Housing API...\n\n";

// Test 1: Database Connection
echo "1. Testing database connection... ";
$test_conn = file_get_contents($base_url . '/test_connection.php');
$result = json_decode($test_conn, true);
echo $result['success'] ? "✓ SUCCESS\n" : "✗ FAILED: " . $result['error'] . "\n";

// Test 2: Get Listings
echo "2. Testing listings endpoint... ";
$listings = file_get_contents($base_url . '/listings.php');
$listings_result = json_decode($listings, true);
echo $listings_result['success'] ? "✓ SUCCESS (" . $listings_result['count'] . " listings)\n" : "✗ FAILED\n";

// Test 3: Test filters
echo "3. Testing filters... ";
$filtered = file_get_contents($base_url . '/listings.php?type=studio');
$filtered_result = json_decode($filtered, true);
echo $filtered_result['success'] ? "✓ SUCCESS\n" : "✗ FAILED\n";

echo "\nAPI Test Complete!\n";
?>
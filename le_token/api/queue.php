<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

if ($db === null) {
    die(json_encode([
        'success' => false,
        'message' => 'Database connection failed'
    ]));
}

$method = $_SERVER['REQUEST_METHOD'];
$request = isset($_GET['action']) ? $_GET['action'] : '';

// Handle different API endpoints
switch($request) {
    case 'generate_token':
        if($method === 'POST') {
            generateToken($db);
        }
        break;
    
    case 'get_tokens':
        if($method === 'GET') {
            getTokens($db);
        }
        break;
    
    case 'call_token':
        if($method === 'POST') {
            callToken($db);
        }
        break;
    
    case 'complete_token':
        if($method === 'POST') {
            completeToken($db);
        }
        break;
    
    case 'cancel_token':
        if($method === 'POST') {
            cancelToken($db);
        }
        break;
    
    case 'get_service_types':
        if($method === 'GET') {
            getServiceTypes($db);
        }
        break;
    
    case 'get_counters':
        if($method === 'GET') {
            getCounters($db);
        }
        break;
    
    case 'get_display_data':
        if($method === 'GET') {
            getDisplayData($db);
        }
        break;
    
    case 'get_statistics':
        if($method === 'GET') {
            getStatistics($db);
        }
        break;
    
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}

function generateToken($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $serviceType = isset($data['service_type']) ? $data['service_type'] : '';
    $customerName = isset($data['customer_name']) ? $data['customer_name'] : '';
    $customerMobile = isset($data['customer_mobile']) ? $data['customer_mobile'] : '';
    $priority = isset($data['priority']) ? $data['priority'] : 'normal';
    
    if(empty($serviceType)) {
        echo json_encode(['success' => false, 'message' => 'Service type is required']);
        return;
    }
    
    try {
        // Get service type code
        $stmt = $db->prepare("SELECT service_code FROM service_types WHERE service_name = ? AND is_active = 1");
        $stmt->execute([$serviceType]);
        $service = $stmt->fetch();
        
        if(!$service) {
            echo json_encode(['success' => false, 'message' => 'Invalid service type']);
            return;
        }
        
        // Generate token number
        $date = date('Ymd');
        $stmt = $db->prepare("SELECT COUNT(*) as count FROM tokens WHERE DATE(created_at) = CURDATE()");
        $stmt->execute();
        $result = $stmt->fetch();
        $tokenCount = $result['count'] + 1;
        $tokenNumber = $service['service_code'] . $date . str_pad($tokenCount, 4, '0', STR_PAD_LEFT);
        
        // Calculate queue position
        $stmt = $db->prepare("SELECT COUNT(*) as count FROM tokens WHERE status = 'waiting' AND service_type = ?");
        $stmt->execute([$serviceType]);
        $result = $stmt->fetch();
        $queuePosition = $result['count'] + 1;
        
        // Insert token
        $stmt = $db->prepare("INSERT INTO tokens (token_number, service_type, customer_name, customer_mobile, priority, queue_position) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$tokenNumber, $serviceType, $customerName, $customerMobile, $priority, $queuePosition]);
        
        $tokenId = $db->lastInsertId();
        
        // Log history
        $stmt = $db->prepare("INSERT INTO token_history (token_id, action, details) VALUES (?, 'generated', ?)");
        $stmt->execute([$tokenId, json_encode(['token_number' => $tokenNumber, 'service_type' => $serviceType])]);
        
        echo json_encode([
            'success' => true,
            'token_number' => $tokenNumber,
            'queue_position' => $queuePosition,
            'service_type' => $serviceType,
            'message' => 'Token generated successfully'
        ]);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function getTokens($db) {
    try {
        $status = isset($_GET['status']) ? $_GET['status'] : '';
        
        $query = "SELECT t.*, c.counter_name, c.counter_number 
                  FROM tokens t 
                  LEFT JOIN counters c ON t.counter_id = c.id 
                  WHERE DATE(t.created_at) = CURDATE()";
        
        if(!empty($status)) {
            $query .= " AND t.status = :status";
        }
        
        $query .= " ORDER BY t.priority DESC, t.created_at ASC";
        
        $stmt = $db->prepare($query);
        
        if(!empty($status)) {
            $stmt->bindParam(':status', $status);
        }
        
        $stmt->execute();
        $tokens = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'tokens' => $tokens]);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function callToken($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $tokenId = isset($data['token_id']) ? $data['token_id'] : 0;
    $counterId = isset($data['counter_id']) ? $data['counter_id'] : 0;
    
    if(empty($tokenId) || empty($counterId)) {
        echo json_encode(['success' => false, 'message' => 'Token ID and Counter ID are required']);
        return;
    }
    
    try {
        $db->beginTransaction();
        
        // Update token status
        $stmt = $db->prepare("UPDATE tokens SET status = 'serving', counter_id = ?, called_at = NOW() WHERE id = ?");
        $stmt->execute([$counterId, $tokenId]);
        
        // Log history
        $stmt = $db->prepare("INSERT INTO token_history (token_id, action, details) VALUES (?, 'called', ?)");
        $stmt->execute([$tokenId, json_encode(['counter_id' => $counterId])]);
        
        // Get token details
        $stmt = $db->prepare("SELECT t.*, c.counter_name, c.counter_number FROM tokens t LEFT JOIN counters c ON t.counter_id = c.id WHERE t.id = ?");
        $stmt->execute([$tokenId]);
        $token = $stmt->fetch();
        
        $db->commit();
        
        echo json_encode([
            'success' => true,
            'token' => $token,
            'message' => 'Token called successfully'
        ]);
        
    } catch(PDOException $e) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function completeToken($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $tokenId = isset($data['token_id']) ? $data['token_id'] : 0;
    
    if(empty($tokenId)) {
        echo json_encode(['success' => false, 'message' => 'Token ID is required']);
        return;
    }
    
    try {
        $stmt = $db->prepare("UPDATE tokens SET status = 'completed', completed_at = NOW() WHERE id = ?");
        $stmt->execute([$tokenId]);
        
        // Log history
        $stmt = $db->prepare("INSERT INTO token_history (token_id, action, details) VALUES (?, 'completed', NULL)");
        $stmt->execute([$tokenId]);
        
        echo json_encode(['success' => true, 'message' => 'Token completed successfully']);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function cancelToken($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $tokenId = isset($data['token_id']) ? $data['token_id'] : 0;
    
    if(empty($tokenId)) {
        echo json_encode(['success' => false, 'message' => 'Token ID is required']);
        return;
    }
    
    try {
        $stmt = $db->prepare("UPDATE tokens SET status = 'cancelled' WHERE id = ?");
        $stmt->execute([$tokenId]);
        
        // Log history
        $stmt = $db->prepare("INSERT INTO token_history (token_id, action, details) VALUES (?, 'cancelled', NULL)");
        $stmt->execute([$tokenId]);
        
        echo json_encode(['success' => true, 'message' => 'Token cancelled successfully']);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function getServiceTypes($db) {
    try {
        $stmt = $db->prepare("SELECT * FROM service_types WHERE is_active = 1 ORDER BY service_name");
        $stmt->execute();
        $services = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'services' => $services]);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function getCounters($db) {
    try {
        $stmt = $db->prepare("SELECT * FROM counters WHERE is_active = 1 ORDER BY counter_number");
        $stmt->execute();
        $counters = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'counters' => $counters]);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function getDisplayData($db) {
    try {
        // Get currently serving tokens
        $stmt = $db->prepare("SELECT t.token_number, t.service_type, c.counter_name, c.counter_number 
                              FROM tokens t 
                              INNER JOIN counters c ON t.counter_id = c.id 
                              WHERE t.status = 'serving' 
                              ORDER BY t.called_at DESC 
                              LIMIT 10");
        $stmt->execute();
        $serving = $stmt->fetchAll();
        
        // Get waiting tokens count by service type
        $stmt = $db->prepare("SELECT service_type, COUNT(*) as count 
                              FROM tokens 
                              WHERE status = 'waiting' AND DATE(created_at) = CURDATE()
                              GROUP BY service_type");
        $stmt->execute();
        $waiting = $stmt->fetchAll();
        
        echo json_encode([
            'success' => true,
            'serving' => $serving,
            'waiting' => $waiting
        ]);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function getStatistics($db) {
    try {
        // Today's statistics
        $stmt = $db->prepare("SELECT 
                              COUNT(*) as total_tokens,
                              SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) as waiting,
                              SUM(CASE WHEN status = 'serving' THEN 1 ELSE 0 END) as serving,
                              SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                              SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
                              FROM tokens 
                              WHERE DATE(created_at) = CURDATE()");
        $stmt->execute();
        $stats = $stmt->fetch();
        
        // Average service time
        $stmt = $db->prepare("SELECT AVG(TIMESTAMPDIFF(MINUTE, called_at, completed_at)) as avg_service_time 
                              FROM tokens 
                              WHERE status = 'completed' AND DATE(created_at) = CURDATE()");
        $stmt->execute();
        $result = $stmt->fetch();
        $stats['avg_service_time'] = round($result['avg_service_time'], 2);
        
        echo json_encode(['success' => true, 'statistics' => $stats]);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}
?>

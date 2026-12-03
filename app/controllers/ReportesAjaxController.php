<?php
require_once __DIR__ . '/../core/BaseController.php';
require_once __DIR__ . '/../models/ReportesModel.php';

class ReportesAjaxController extends BaseController {
    
    public function ejecutar($action, $data) {
        if (method_exists($this, $action)) return $this->$action($data);
        return $this->jsonResponse(['success' => false, 'message' => 'Acción no válida'], 404);
    }

    protected function cargarFiltros($data) {
        $model = new ReportesModel();
        return $this->jsonResponse(['success' => true, 'data' => $model->obtenerFiltros()]);
    }

    protected function generar($data) {
        $model = new ReportesModel();
        $resultados = $model->generarReporte($data);
        return $this->jsonResponse(['success' => true, 'data' => $resultados]);
    }

    protected function generarServidor($data) {
        $draw = isset($data['draw']) ? max(0, (int)$data['draw']) : 0;
        $start = isset($data['start']) ? max(0, (int)$data['start']) : 0;
        $length = isset($data['length']) ? (int)$data['length'] : 10;
        $length = $length === -1 ? -1 : max(1, $length);
        $search = isset($data['search']['value']) ? trim((string)$data['search']['value']) : '';
        $orderColumn = isset($data['order'][0]['column']) ? (int)$data['order'][0]['column'] : 0;
        $orderDirection = isset($data['order'][0]['dir']) && strtolower($data['order'][0]['dir']) === 'asc'
            ? 'ASC'
            : 'DESC';

        $resultado = (new ReportesModel())->generarReporteServidor(
            $data,
            $draw,
            $start,
            $length,
            $search,
            $orderColumn,
            $orderDirection
        );

        if (!$resultado['success']) {
            return $this->jsonResponse([
                'draw' => $draw,
                'recordsTotal' => 0,
                'recordsFiltered' => 0,
                'data' => [],
                'error' => 'Error al generar el reporte'
            ], 500);
        }

        return $this->jsonResponse($resultado['datos']);
    }
}

if (isset($_POST['action'])) {
    $controller = new ReportesAjaxController();
    $controller->ejecutar($_POST['action'], $_POST);
}
?>
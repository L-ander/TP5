<?php

	require_once '../../config/conex.php';
	// require_once 'logs.php';

	class productoModel extends Conexion {

		private $id;
		private $nombre;
		private $id_linea;
		private $presentacion;
		private $id_medida;
        private $precio;

		// FASE 1: Acceso a los datos del producto
		public function setId($id) { $this->id = $id; }
		public function getId() { return $this->id; }
		public function setNombre($nombre) { $this->nombre = $nombre; }
		public function getNombre() { return $this->nombre; }
		public function setLinea($id_linea) { $this->id_linea = $id_linea; }
		public function getLinea() { return $this->id_linea; }
		public function setPresentacion($presentacion) { $this->presentacion = $presentacion; }
		public function getPresentacion() { return $this->presentacion; }
		public function setMedida($id_medida) { $this->id_medida = $id_medida; }
		public function getMedida() { return $this->id_medida; }
		public function setPrecio($precio) { $this->precio = $precio; }
		public function getPrecio() { return $this->precio; }

		// FASE 2: Consultas del catálogo
		public function listar() {
			try {
				$sql = "SELECT p.id AS id, p.nombre AS nombre, lp.nombre as nombre_linea, pr.contenido AS nombre_presentacion,  u.medida AS nombre_medida, p.precio AS precio
				FROM producto p
				JOIN linea_producto lp ON p.id_linea = lp.id
				JOIN presentacion pr ON p.presentacion = pr.id
				JOIN unidad_medida u ON p.id_medida = u.id";

				$stmt = parent::conectar()->prepare($sql);
				$stmt->execute();
				$data = $stmt->fetchAll(PDO::FETCH_ASSOC);
				return array('success' => true, 'datos' => $data);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function listarServidor($draw, $start, $length, $searchValue, $orderColumn, $orderDirection) {
			try {
				$conexion = parent::conectar();
				$from = " FROM producto p
					JOIN linea_producto lp ON p.id_linea = lp.id
					JOIN presentacion pr ON p.presentacion = pr.id
					JOIN unidad_medida u ON p.id_medida = u.id";

				$total = (int)$conexion->query("SELECT COUNT(*)" . $from)->fetchColumn();
				$where = '';
				$params = [];
				if ($searchValue !== '') {
					$where = " WHERE CAST(p.id AS CHAR) LIKE :search1
						OR p.nombre LIKE :search2
						OR lp.nombre LIKE :search3
						OR pr.contenido LIKE :search4
						OR u.medida LIKE :search5
						OR CAST(p.precio AS CHAR) LIKE :search6";
					for ($indice = 1; $indice <= 6; $indice++) {
						$params[':search' . $indice] = '%' . $searchValue . '%';
					}
				}

				$stmtFiltered = $conexion->prepare("SELECT COUNT(*)" . $from . $where);
				foreach ($params as $clave => $valor) {
					$stmtFiltered->bindValue($clave, $valor, PDO::PARAM_STR);
				}
				$stmtFiltered->execute();
				$filtered = (int)$stmtFiltered->fetchColumn();

				$columnas = [
					0 => 'p.id',
					1 => 'p.nombre',
					2 => 'lp.nombre',
					3 => 'pr.contenido',
					4 => 'u.medida',
					5 => 'p.precio'
				];
				$columna = isset($columnas[$orderColumn]) ? $columnas[$orderColumn] : 'p.id';
				$direccion = strtoupper($orderDirection) === 'ASC' ? 'ASC' : 'DESC';
				$sql = "SELECT p.id, p.nombre, lp.nombre AS nombre_linea,
						pr.contenido AS nombre_presentacion, u.medida AS nombre_medida, p.precio"
					. $from . $where . " ORDER BY " . $columna . " " . $direccion;

				if ($length !== -1) {
					$sql .= " LIMIT :length OFFSET :start";
				}
				$stmt = $conexion->prepare($sql);
				foreach ($params as $clave => $valor) {
					$stmt->bindValue($clave, $valor, PDO::PARAM_STR);
				}
				if ($length !== -1) {
					$stmt->bindValue(':length', $length, PDO::PARAM_INT);
					$stmt->bindValue(':start', $start, PDO::PARAM_INT);
				}
				$stmt->execute();

				return [
					'success' => true,
					'datos' => [
						'draw' => (int)$draw,
						'recordsTotal' => $total,
						'recordsFiltered' => $filtered,
						'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)
					]
				];
			} catch (Exception $e) {
				return ['success' => false, 'error' => $e->getMessage()];
			}
		}

		public function verificarExistencia() {
			try {
				$sql = "SELECT id FROM producto WHERE nombre = :nombre LIMIT 1";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(":nombre", $this->getNombre(), PDO::PARAM_STR);
				$stmt->execute();

				return array('success' => true, 'existe' => $stmt->fetchColumn() !== false);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function consultar() {
    try {
        $sql = "SELECT p.id AS id, p.nombre AS nombre, p.id_linea AS id_linea, p.presentacion AS presentacion, p.id_medida AS id_medida, 
                lp.nombre AS nombre_linea, pr.contenido AS nombre_presentacion, u.medida AS nombre_medida, p.precio AS precio
                FROM producto p
                JOIN linea_producto lp ON p.id_linea = lp.id
                JOIN presentacion pr ON p.presentacion = pr.id
                JOIN unidad_medida u ON p.id_medida = u.id
                WHERE p.id = :id";

        $stmt = parent::conectar()->prepare($sql);
        $stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
        $stmt->execute();
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC); 
        return array('success' => true, 'datos' => $data);
    } catch (Exception $e) {
        return array('success' => false, 'error' => $e->getMessage());
    }
}

		// FASE 3: Alta de producto
		public function crear() {
			try {
				$sql = "INSERT INTO producto (nombre, id_linea, presentacion, id_medida, precio) VALUES (:nombre, :id_linea, :presentacion, :id_medida, :precio)";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(":nombre", $this->getNombre(), PDO::PARAM_STR);
				$stmt->bindValue(":id_linea", $this->getLinea(), PDO::PARAM_INT);
				$stmt->bindValue(":presentacion", $this->getPresentacion(), PDO::PARAM_INT);
				$stmt->bindValue(":id_medida", $this->getMedida(), PDO::PARAM_INT);
				$stmt->bindValue(":precio", $this->getPrecio(), PDO::PARAM_STR);
				$stmt->execute();
				return array('success' => true);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		// FASE 4: Opciones para los formularios
		public function obtenerLineas() {
			try {
				$sql = "SELECT id, nombre FROM linea_producto ORDER BY nombre ASC";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->execute();
				$data = $stmt->fetchAll(PDO::FETCH_ASSOC);
				return array('success' => true, 'datos' => $data);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function obtenerPresentaciones() {
			try {
				$sql = "SELECT id, contenido FROM presentacion ORDER BY contenido ASC";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->execute();
				$data = $stmt->fetchAll(PDO::FETCH_ASSOC);
				return array('success' => true, 'datos' => $data);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function obtenerMedidas() {
			try {
				$sql = "SELECT id, medida FROM unidad_medida ORDER BY medida ASC";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->execute();
				$data = $stmt->fetchAll(PDO::FETCH_ASSOC);
				return array('success' => true, 'datos' => $data);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function buscarCatalogo($tipo, $texto) {
			try {
				$catalogos = [
					'linea' => ['tabla' => 'linea_producto', 'campo' => 'nombre'],
					'presentacion' => ['tabla' => 'presentacion', 'campo' => 'contenido'],
					'medida' => ['tabla' => 'unidad_medida', 'campo' => 'medida']
				];

				if (!isset($catalogos[$tipo])) {
					return ['success' => false, 'error' => 'Catálogo no válido'];
				}

				$tabla = $catalogos[$tipo]['tabla'];
				$campo = $catalogos[$tipo]['campo'];
				$sql = "SELECT id, {$campo} AS texto FROM {$tabla} WHERE {$campo} LIKE :texto ORDER BY {$campo} ASC LIMIT 10";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(':texto', '%' . $texto . '%', PDO::PARAM_STR);
				$stmt->execute();

				return ['success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
			} catch (Exception $e) {
				return ['success' => false, 'error' => $e->getMessage()];
			}
		}

		// FASE 5: Edición y eliminación
		public function editar() {
			try {
				$sql = "UPDATE producto SET nombre = :nombre, id_linea = :id_linea, presentacion = :presentacion, id_medida = :id_medida, precio = :precio WHERE id = :id";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(":nombre", $this->getNombre(), PDO::PARAM_STR);
				$stmt->bindValue(":id_linea", $this->getLinea(), PDO::PARAM_INT);
				$stmt->bindValue(":presentacion", $this->getPresentacion(), PDO::PARAM_INT);
				$stmt->bindValue(":id_medida", $this->getMedida(), PDO::PARAM_INT);
				$stmt->bindValue(":precio", $this->getPrecio(), PDO::PARAM_STR);
				$stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();
				return array('success' => true);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function eliminar() {
			try {
				$sql = "SELECT 1 FROM detalle_pedido WHERE id_producto = :id LIMIT 1";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();

				if ($stmt->fetchColumn()) {
					return array('success' => false, 'referenced' => true);
				}

				$sql = "DELETE FROM producto WHERE id = :id";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();
				return array('success' => true);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}
	}
?>
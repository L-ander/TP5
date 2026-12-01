<?php

	require_once '../../config/conex.php';

	class rolModel extends Conexion {

		private $id;
		private $nombre;

		// FASE 1: Estado del modelo
		public function setId($id) { $this->id = $id; }
		public function getId() { return $this->id; }
		public function setNombre($nombre) { $this->nombre = $nombre; }
		public function getNombre() { return $this->nombre; }

		// FASE 2: Consultas de roles
		public function listar() {
			try {
				$sql = "SELECT r.id AS id, r.nombre AS nombre FROM roles r ORDER BY r.id";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->execute();
				return array('success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC));
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function consultar() {
			try {
				$sql = "SELECT r.id AS id, r.nombre AS nombre FROM roles r WHERE r.id = :id";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();
				return array('success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC));
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		// FASE 3: Alta, edición y eliminación de roles
		public function crear() {
			try {
				$conex = parent::conectar();

				$stmt = $conex->prepare("INSERT INTO roles (nombre) VALUES (:nombre)");
				$stmt->bindValue(":nombre", $this->getNombre(), PDO::PARAM_STR);
				$stmt->execute();
				return array('success' => true, 'id' => (int)$conex->lastInsertId());
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function editar() {
			try {
				$conex = parent::conectar();

				$stmt = $conex->prepare("UPDATE roles SET nombre = :nombre WHERE id = :id");
				$stmt->bindValue(":nombre", $this->getNombre(), PDO::PARAM_STR);
				$stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();
				return array('success' => true);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function eliminar() {
			$conex = null;
			try {
				$conex = parent::conectar();

				$conex->beginTransaction();

				// Primero sus permisos (la FK no tiene ON DELETE CASCADE)
				$del = $conex->prepare("DELETE FROM permisos WHERE cod_rol = :id");
				$del->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$del->execute();

				$stmt = $conex->prepare("DELETE FROM roles WHERE id = :id");
				$stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();

				$conex->commit();
				return array('success' => true);
			} catch (Exception $e) {
				if ($conex && $conex->inTransaction()) { $conex->rollBack(); }
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		public function tieneUsuarios() {
			try {
				$stmt = parent::conectar()->prepare("SELECT COUNT(*) FROM usuario WHERE cod_rol = :id");
				$stmt->bindValue(":id", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();
				return array('success' => true, 'existe' => $stmt->fetchColumn() > 0);
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		// FASE 4: Relación de permisos entre roles y módulos

		public function listarModulos() {
			try {
				$sql = "SELECT id, Modulo AS nombre FROM modulo WHERE Modulo != 'Permisos' ORDER BY Modulo";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->execute();
				return array('success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC));
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		// Usa setId() con el id del rol
		public function obtenerPermisosRol() {
			try {
				$sql = "SELECT cod_modulo FROM permisos WHERE cod_rol = :rol";
				$stmt = parent::conectar()->prepare($sql);
				$stmt->bindValue(":rol", $this->getId(), PDO::PARAM_INT);
				$stmt->execute();
				return array('success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC));
			} catch (Exception $e) {
				return array('success' => false, 'error' => $e->getMessage());
			}
		}

		// Usa setId() con el id del rol. Reemplaza todos sus permisos por la lista recibida.
		public function guardarPermisosRol($modulos) {
			$conex = null;
			try {
				$conex = parent::conectar();
				$conex->beginTransaction();

				$del = $conex->prepare("DELETE FROM permisos WHERE cod_rol = :rol");
				$del->bindValue(":rol", $this->getId(), PDO::PARAM_INT);
				$del->execute();

				$ins = $conex->prepare("INSERT INTO permisos (cod_rol, cod_modulo) VALUES (:rol, :modulo)");
				foreach (array_unique(array_map('intval', $modulos)) as $idModulo) {
					$ins->bindValue(":rol", (int)$this->getId(), PDO::PARAM_INT);
					$ins->bindValue(":modulo", $idModulo, PDO::PARAM_INT);
					$ins->execute();
				}

				$conex->commit();
				return array('success' => true);
			} catch (Exception $e) {
				if ($conex && $conex->inTransaction()) { $conex->rollBack(); }
				return array('success' => false, 'error' => $e->getMessage());
			}
		}
	}
?>

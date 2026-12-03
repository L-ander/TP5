<?php
require_once __DIR__ . '/../../config/conex.php';

class PedidoModel extends Conexion {
    private $id;
    private $id_cliente;
    private $id_vendedor;
    private $fecha;
    private $detalle = [];
    private $ids_productos = [];
    private $id_estatus;

    public function setId($id) {
        $this->id = $id;
    }

    public function getId() {
        return $this->id;
    }

    public function setCliente($id_cliente) {
        $this->id_cliente = $id_cliente;
    }

    public function getCliente() {
        return $this->id_cliente;
    }

    public function setVendedor($id_vendedor) {
        $this->id_vendedor = $id_vendedor;
    }

    public function getVendedor() {
        return $this->id_vendedor;
    }

    public function setFecha($fecha) {
        $this->fecha = $fecha;
    }

    public function getFecha() {
        return $this->fecha;
    }

    public function setDetalle($detalle) {
        $this->detalle = $detalle;
    }

    public function getDetalle() {
        return $this->detalle;
    }

    public function setIdsProductos($idsProductos) {
        $this->ids_productos = $idsProductos;
    }

    public function getIdsProductos() {
        return $this->ids_productos;
    }

    public function setEstatus($id_estatus) {
        $this->id_estatus = $id_estatus;
    }

    public function getEstatus() {
        return $this->id_estatus;
    }

    // -------------------------------------------------------------------------------------------------
    // listar
    // -------------------------------------------------------------------------------------------------
    public function listarOrdenes() {
        try {
            $conexion = parent::conectar();

            $stmt = $conexion->prepare(
                "SELECT p.id, p.fecha, p.fecha_entrega, p.total, p.id_cliente, p.id_vendedor, p.id_estatus,
                        COALESCE(c.nombre, '') AS cliente,
                        COALESCE(u.nombre, '') AS vendedor,
                        COALESCE(NULLIF(TRIM(CONCAT(COALESCE(c.nombre, ''), ' ', COALESCE(c.apellido, ''))), ''), 'No disponible') AS cliente_completo,
                        COALESCE(NULLIF(TRIM(CONCAT(COALESCE(u.nombre, ''), ' ', COALESCE(u.apellido, ''))), ''), 'No disponible') AS vendedor_completo,
                        COALESCE(e.nombre, 'Pendiente') AS estatus,
                        COUNT(dp.id) AS productos
                 FROM pedido p
                 LEFT JOIN cliente c ON p.id_cliente = c.id
                 LEFT JOIN personal u ON p.id_vendedor = u.id
                 LEFT JOIN estatus e ON p.id_estatus = e.id
                 LEFT JOIN detalle_pedido dp ON dp.id_pedido = p.id
                 GROUP BY p.id, p.fecha, p.fecha_entrega, p.total, p.id_cliente, p.id_vendedor, p.id_estatus,
                          c.nombre, c.apellido, u.nombre, u.apellido, e.nombre
                 ORDER BY p.id DESC"
            );
            $stmt->execute();
            return array('success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC));
        } catch (Exception $e) {
            return array('success' => false, 'error' => $e->getMessage());
        }
    }

    public function listarOrdenesServidor($draw, $start, $length, $searchValue, $orderColumn, $orderDirection) {
        try {
            $conexion = parent::conectar();

            $stmtTotal = $conexion->query("SELECT COUNT(*) AS total FROM pedido");
            $totalData = (int)$stmtTotal->fetch(PDO::FETCH_ASSOC)['total'];

            $where = '';
            $params = [];
            if ($searchValue !== '') {
                $where = " WHERE
                    CAST(p.id AS CHAR) LIKE :search1
                    OR COALESCE(c.nombre, '') LIKE :search2
                    OR COALESCE(u.nombre, '') LIKE :search3
                    OR CAST(p.fecha AS CHAR) LIKE :search4
                    OR CAST(p.total AS CHAR) LIKE :search5
                    OR COALESCE(e.nombre, '') LIKE :search6";
                for ($indice = 1; $indice <= 6; $indice++) {
                    $params[':search' . $indice] = '%' . $searchValue . '%';
                }
            }

            $from = " FROM pedido p
                LEFT JOIN cliente c ON p.id_cliente = c.id
                LEFT JOIN personal u ON p.id_vendedor = u.id
                LEFT JOIN estatus e ON p.id_estatus = e.id";

            $stmtFiltered = $conexion->prepare(
                "SELECT COUNT(DISTINCT p.id) AS total" . $from . $where
            );
            foreach ($params as $clave => $valor) {
                $stmtFiltered->bindValue($clave, $valor, PDO::PARAM_STR);
            }
            $stmtFiltered->execute();
            $totalFiltered = (int)$stmtFiltered->fetch(PDO::FETCH_ASSOC)['total'];

            $columnasOrden = [
                0 => 'p.id',
                1 => 'c.nombre',
                2 => 'u.nombre',
                3 => 'p.fecha',
                4 => 'COUNT(dp.id)',
                5 => 'p.total',
                6 => 'e.nombre'
            ];
            $columnaOrden = isset($columnasOrden[$orderColumn])
                ? $columnasOrden[$orderColumn]
                : 'p.id';
            $direccionOrden = strtoupper($orderDirection) === 'ASC' ? 'ASC' : 'DESC';

            $sql = "SELECT p.id, p.fecha, p.fecha_entrega, p.total, p.id_cliente, p.id_vendedor, p.id_estatus,
                           COALESCE(c.nombre, '') AS cliente,
                           COALESCE(u.nombre, '') AS vendedor,
                           COALESCE(NULLIF(TRIM(CONCAT(COALESCE(c.nombre, ''), ' ', COALESCE(c.apellido, ''))), ''), 'No disponible') AS cliente_completo,
                           COALESCE(NULLIF(TRIM(CONCAT(COALESCE(u.nombre, ''), ' ', COALESCE(u.apellido, ''))), ''), 'No disponible') AS vendedor_completo,
                           COALESCE(e.nombre, 'Pendiente') AS estatus,
                           COUNT(dp.id) AS productos
                    " . $from . "
                    LEFT JOIN detalle_pedido dp ON dp.id_pedido = p.id
                    " . $where . "
                    GROUP BY p.id, p.fecha, p.fecha_entrega, p.total, p.id_cliente, p.id_vendedor, p.id_estatus,
                             c.nombre, c.apellido, u.nombre, u.apellido, e.nombre
                    ORDER BY " . $columnaOrden . " " . $direccionOrden;

            $stmt = $conexion->prepare($sql);
            foreach ($params as $clave => $valor) {
                $stmt->bindValue($clave, $valor, PDO::PARAM_STR);
            }

            if ($length != -1) {
                $sql .= " LIMIT :length OFFSET :start";
                $stmt = $conexion->prepare($sql);
                foreach ($params as $clave => $valor) {
                    $stmt->bindValue($clave, $valor, PDO::PARAM_STR);
                }
                $stmt->bindValue(':length', $length, PDO::PARAM_INT);
                $stmt->bindValue(':start', $start, PDO::PARAM_INT);
            }

            $stmt->execute();
            $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return [
                'success' => true,
                'datos' => [
                    'draw' => intval($draw),
                    'recordsTotal' => $totalData,
                    'recordsFiltered' => $totalFiltered,
                    'data' => $data
                ]
            ];
        } catch (Exception $e) {
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    public function listarProductos() {
        try {
            $conexion = parent::conectar();

            $stmt = $conexion->prepare(
                "SELECT p.id,
                        p.nombre AS nombre,
                        pr.contenido AS presentacion,
                        um.medida AS medida,
                        p.precio,
                        0 AS stock
                 FROM producto p
                 LEFT JOIN presentacion pr ON p.presentacion = pr.id
                 LEFT JOIN unidad_medida um ON p.id_medida = um.id
                 ORDER BY p.nombre ASC, pr.contenido ASC"
            );
            $stmt->execute();
            return array('success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC));
        } catch (Exception $e) {
            return array('success' => false, 'error' => $e->getMessage());
        }
    }

    public function buscarCatalogo($tipo, $texto) {
        try {
            $conexion = parent::conectar();

            if ($tipo === 'cliente' || $tipo === 'vendedor') {
                $tabla = $tipo === 'cliente' ? 'cliente' : 'personal';
                $sql = "SELECT id, TRIM(CONCAT(COALESCE(nombre, ''), ' ', COALESCE(apellido, ''))) AS texto
                        FROM {$tabla}
                        WHERE CONCAT(COALESCE(nombre, ''), ' ', COALESCE(apellido, '')) LIKE :texto
                        ORDER BY nombre ASC, apellido ASC
                        LIMIT 10";
                $stmt = $conexion->prepare($sql);
                $stmt->bindValue(':texto', '%' . $texto . '%', PDO::PARAM_STR);
                $stmt->execute();
                return ['success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
            }

            if ($tipo !== 'producto') {
                return ['success' => false, 'error' => 'Catálogo no válido'];
            }

            $sql = "SELECT p.id, p.nombre, COALESCE(pr.contenido, '') AS presentacion,
                           COALESCE(um.medida, '') AS medida, p.precio
                    FROM producto p
                    LEFT JOIN presentacion pr ON p.presentacion = pr.id
                    LEFT JOIN unidad_medida um ON p.id_medida = um.id
                    WHERE p.nombre LIKE :nombre
                       OR COALESCE(pr.contenido, '') LIKE :presentacion
                       OR COALESCE(um.medida, '') LIKE :medida
                    ORDER BY p.nombre ASC, pr.contenido ASC
                    LIMIT 10";
            $stmt = $conexion->prepare($sql);
            $parametro = '%' . $texto . '%';
            $stmt->bindValue(':nombre', $parametro, PDO::PARAM_STR);
            $stmt->bindValue(':presentacion', $parametro, PDO::PARAM_STR);
            $stmt->bindValue(':medida', $parametro, PDO::PARAM_STR);
            $stmt->execute();

            $datos = $stmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($datos as &$producto) {
                $producto['texto'] = $producto['nombre'];
                $atributos = [];
                if ($producto['presentacion'] !== '') {
                    $atributos[] = $producto['presentacion'];
                }
                if ($producto['medida'] !== '') {
                    $atributos[] = $producto['medida'];
                }
                if ($atributos) {
                    $producto['texto'] .= ' (' . implode(' ', $atributos) . ')';
                }
            }
            unset($producto);

            return ['success' => true, 'datos' => $datos];
        } catch (Exception $e) {
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    public function listarDetalle($idOrden) {
        try {
            $conexion = parent::conectar();
            $this->setId($idOrden);

            $stmt = $conexion->prepare(
                "SELECT dp.id, dp.id_pedido, dp.id_producto, dp.cantidad, dp.precio_unitario,
                        (dp.cantidad * dp.precio_unitario) AS subtotal,
                        COALESCE(NULLIF(pr.nombre, ''), CAST(dp.id_producto AS CHAR)) AS producto,
                        presentacion.contenido AS presentacion,
                        medida.medida AS medida
                 FROM detalle_pedido dp
                 LEFT JOIN producto pr ON dp.id_producto = pr.id
                 LEFT JOIN presentacion ON pr.presentacion = presentacion.id
                 LEFT JOIN unidad_medida medida ON pr.id_medida = medida.id
                 WHERE dp.id_pedido = :id_pedido
                 ORDER BY dp.id ASC"
            );
            $stmt->bindValue(':id_pedido', $this->getId(), PDO::PARAM_INT);
            $stmt->execute();
            return array('success' => true, 'datos' => $stmt->fetchAll(PDO::FETCH_ASSOC));
        } catch (Exception $e) {
            return array('success' => false, 'error' => $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------------------------------
    // crear y modificar
    // -------------------------------------------------------------------------------------------------
    public function obtenerPedido($idPedido) {
        try {
            $conexion = parent::conectar();
            $this->setId($idPedido);
            $stmt = $conexion->prepare("SELECT id, id_estatus FROM pedido WHERE id = :id");
            $stmt->bindValue(':id', $this->getId(), PDO::PARAM_INT);
            $stmt->execute();

            return array('success' => true, 'datos' => $stmt->fetch(PDO::FETCH_ASSOC));
        } catch (Exception $e) {
            return array('success' => false, 'error' => $e->getMessage());
        }
    }

    public function obtenerDatosPedido($idPedido, $idCliente, $idVendedor, $idsProductos) {
        try {
            $conexion = parent::conectar();
            $this->setId($idPedido);
            $this->setCliente($idCliente);
            $this->setVendedor($idVendedor);
            $this->setIdsProductos($idsProductos);

            $pedido = $conexion->prepare("SELECT id, id_estatus FROM pedido WHERE id = :id");
            $pedido->bindValue(':id', $this->getId(), PDO::PARAM_INT);
            $pedido->execute();

            $cliente = $conexion->prepare("SELECT id FROM cliente WHERE id = :id");
            $cliente->bindValue(':id', $this->getCliente(), PDO::PARAM_INT);
            $cliente->execute();

            $vendedor = $conexion->prepare("SELECT id FROM personal WHERE id = :id");
            $vendedor->bindValue(':id', $this->getVendedor(), PDO::PARAM_INT);
            $vendedor->execute();

            $marcadores = $this->getIdsProductos()
                ? implode(', ', array_fill(0, count($this->getIdsProductos()), '?'))
                : 'NULL';
            $productos = $conexion->prepare(
                "SELECT id, precio FROM producto WHERE id IN (" . $marcadores . ")"
            );
            foreach ($this->getIdsProductos() as $indice => $idProducto) {
                $productos->bindValue($indice + 1, $idProducto, PDO::PARAM_INT);
            }
            $productos->execute();

            return array(
                'success' => true,
                'datos' => array(
                    'pedido' => $pedido->fetch(PDO::FETCH_ASSOC),
                    'cliente' => $cliente->fetch(PDO::FETCH_ASSOC),
                    'vendedor' => $vendedor->fetch(PDO::FETCH_ASSOC),
                    'productos' => $productos->fetchAll(PDO::FETCH_ASSOC)
                )
            );
        } catch (Exception $e) {
            return array('success' => false, 'error' => $e->getMessage());
        }
    }

    public function guardarPedido() {
        try {
            $conexion = parent::conectar();
            $idPedido = $this->getId();
            $idCliente = $this->getCliente();
            $idVendedor = $this->getVendedor();
            $fecha = $this->getFecha();
            $detalle = $this->getDetalle();

            $conexion->beginTransaction();

            if ($idPedido > 0) {
                $sql = "UPDATE pedido SET id_cliente = :id_cliente, id_vendedor = :id_vendedor,
                        fecha = :fecha WHERE id = :id";
                $stmt = $conexion->prepare($sql);
                $stmt->bindParam(':id_cliente', $idCliente, PDO::PARAM_INT);
                $stmt->bindParam(':id_vendedor', $idVendedor, PDO::PARAM_INT);
                $stmt->bindParam(':fecha', $fecha, PDO::PARAM_STR);
                $stmt->bindParam(':id', $idPedido, PDO::PARAM_INT);
                $ok = $stmt->execute();
            } else {
                $sql = "INSERT INTO pedido (id_cliente, id_vendedor, fecha, total, id_estatus)
                        VALUES (:id_cliente, :id_vendedor, :fecha, :total, :id_estatus)";
                $stmt = $conexion->prepare($sql);
                $totalInicial = 0;
                $estatus = 1;
                $stmt->bindParam(':id_cliente', $idCliente, PDO::PARAM_INT);
                $stmt->bindParam(':id_vendedor', $idVendedor, PDO::PARAM_INT);
                $stmt->bindParam(':fecha', $fecha, PDO::PARAM_STR);
                $stmt->bindParam(':total', $totalInicial, PDO::PARAM_INT);
                $stmt->bindParam(':id_estatus', $estatus, PDO::PARAM_INT);
                $ok = $stmt->execute();
                $this->setId($conexion->lastInsertId());
                $idPedido = $this->getId();
            }

            if (!$ok) {
                throw new Exception('No se pudo guardar la cabecera del pedido');
            }

            $borrarDetalle = $conexion->prepare("DELETE FROM detalle_pedido WHERE id_pedido = :id_pedido");
            $borrarDetalle->bindParam(':id_pedido', $idPedido, PDO::PARAM_INT);
            $borrarDetalle->execute();

            foreach ($detalle as $item) {
                $idProducto = $item['id_producto'];
                $cantidad = $item['cantidad'];
                $precio = $item['precio_unitario'];

                $sql = "INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario)
                    VALUES (:id_pedido, :id_producto, :cantidad, :precio_unitario)";
                $stmt = $conexion->prepare($sql);
                $stmt->bindParam(':id_pedido', $idPedido, PDO::PARAM_INT);
                $stmt->bindParam(':id_producto', $idProducto, PDO::PARAM_INT);
                $stmt->bindParam(':cantidad', $cantidad, PDO::PARAM_INT);
                $stmt->bindParam(':precio_unitario', $precio, PDO::PARAM_STR);
                $stmt->execute();
            }

            $actualizarTotal = $conexion->prepare(
                "UPDATE pedido
                 SET total = (
                     SELECT COALESCE(SUM(cantidad * precio_unitario), 0)
                     FROM detalle_pedido
                     WHERE id_pedido = :id_pedido
                 )
                 WHERE id = :id"
            );
            $actualizarTotal->bindParam(':id_pedido', $idPedido, PDO::PARAM_INT);
            $actualizarTotal->bindParam(':id', $idPedido, PDO::PARAM_INT);
            $actualizarTotal->execute();
            $conexion->commit();
            return array('success' => true, 'datos' => array('id' => $idPedido));
        } catch (Exception $e) {
            if (isset($conexion) && $conexion && $conexion->inTransaction()) {
                $conexion->rollBack();
            }
            return array('success' => false, 'error' => $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------------------------------
    // cambiar estatus
    // -------------------------------------------------------------------------------------------------
    public function cambiarEstatusPedido($idPedido, $idEstatus, $fechaEntrega) {
        try {
            $conexion = parent::conectar();
            $this->setId($idPedido);
            $this->setEstatus($idEstatus);

            $conexion->beginTransaction();
            $stmt = $conexion->prepare(
                "UPDATE pedido SET id_estatus = :id_estatus, fecha_entrega = :fecha_entrega
                 WHERE id = :id AND id_estatus = 1"
            );
            $stmt->bindValue(':id_estatus', $this->getEstatus(), PDO::PARAM_INT);
            if ($fechaEntrega === null) {
                $stmt->bindValue(':fecha_entrega', null, PDO::PARAM_NULL);
            } else {
                $stmt->bindValue(':fecha_entrega', $fechaEntrega, PDO::PARAM_STR);
            }
            $stmt->bindValue(':id', $this->getId(), PDO::PARAM_INT);
            $stmt->execute();

            $filasAfectadas = $stmt->rowCount();
            if ($filasAfectadas !== 1) {
                $conexion->rollBack();
                return array('success' => true, 'filasAfectadas' => $filasAfectadas);
            }

            if ($this->getEstatus() === 2) {
                $stmtFecha = $conexion->prepare(
                    "UPDATE pedido SET fecha_entrega = :fecha_entrega
                     WHERE id = :id AND id_estatus = 2"
                );
                $stmtFecha->bindValue(':fecha_entrega', $fechaEntrega, PDO::PARAM_STR);
                $stmtFecha->bindValue(':id', $this->getId(), PDO::PARAM_INT);
                $stmtFecha->execute();
            }

            $conexion->commit();
            return array('success' => true, 'filasAfectadas' => $filasAfectadas);
        } catch (Exception $e) {
            if (isset($conexion) && $conexion && $conexion->inTransaction()) {
                $conexion->rollBack();
            }
            return array('success' => false, 'error' => $e->getMessage());
        }
    }

    // -------------------------------------------------------------------------------------------------
    // eliminar
    // -------------------------------------------------------------------------------------------------
    public function eliminarPedido($idPedido) {
        try {
            $conexion = parent::conectar();
            $this->setId($idPedido);

            $conexion->beginTransaction();
            $detalle = $conexion->prepare("DELETE FROM detalle_pedido WHERE id_pedido = :id_pedido");
            $detalle->bindValue(':id_pedido', $this->getId(), PDO::PARAM_INT);
            $detalle->execute();
            $stmt = $conexion->prepare("DELETE FROM pedido WHERE id = :id");
            $stmt->bindValue(':id', $this->getId(), PDO::PARAM_INT);
            $ok = $stmt->execute();
            $conexion->commit();
            return array('success' => $ok);
        } catch (Exception $e) {
            if (isset($conexion) && $conexion && $conexion->inTransaction()) {
                $conexion->rollBack();
            }
            return array('success' => false, 'error' => $e->getMessage());
        }
    }
}
?>
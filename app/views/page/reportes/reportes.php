<link rel="stylesheet" href="public/css/home.css?v=2">
<section class="content">
    <div class="container-fluid">
        <div class="bloque-encabezado"><h2>Módulo de Reportes</h2></div>
        
        <div class="card reportes-filtro-card">
            <div class="header">
                <h2><i class="material-icons">tune</i> Criterios de búsqueda</h2>
            </div>
            <div class="body">
                <form id="formReportes" target="_blank" action="app/controllers/ReportePDF.php" method="GET">
                    <div class="reportes-campo">
                        <label for="tipo">Tipo de reporte</label>
                        <select name="tipo" id="tipo" class="form-control show-tick" required>
                            <option value="fecha">REPORTE DE PEDIDO POR FECHA</option>
                            <option value="vendedor">REPORTE DE PEDIDO POR VENDEDOR</option>
                            <option value="cliente">REPORTE DE PEDIDOS POR CLIENTE</option>
                            <option value="articulo">REPORTE DE PEDIDO POR PRODUCTO</option>
                        </select>
                    </div>
                    <div class="reportes-grid reportes-grid-filtros">
                        <div class="reportes-campo">
                            <label for="pedido">Número de pedido</label>
                            <input type="number" name="pedido" id="pedido" class="form-control" placeholder="Ej. 21550">
                        </div>
                        <div class="reportes-campo">
                            <label for="id_cliente">Cliente</label>
                            <select name="id_cliente" id="id_cliente" class="form-control show-tick"><option value="">Todos</option></select>
                        </div>
                        <div class="reportes-campo">
                            <label for="id_producto">Producto</label>
                            <select name="id_producto" id="id_producto" class="form-control show-tick"><option value="">Todos</option></select>
                        </div>
                        <div class="reportes-campo">
                            <label for="id_vendedor">Vendedor</label>
                            <select name="id_vendedor" id="id_vendedor" class="form-control show-tick"><option value="">Todos</option></select>
                        </div>
                    </div>
                    <div class="reportes-grid reportes-grid-fechas">
                        <div class="reportes-campo">
                            <label for="fecha_desde">Fecha desde</label>
                            <input type="date" name="fecha_desde" id="fecha_desde" class="form-control">
                        </div>
                        <div class="reportes-campo">
                            <label for="fecha_hasta">Hasta</label>
                            <input type="date" name="fecha_hasta" id="fecha_hasta" class="form-control">
                        </div>
                        <div class="reportes-acciones">
                            <button type="button" class="btn btn-success waves-effect" id="btnBuscar">Buscar</button>
                            <button type="submit" class="btn btn-pdf waves-effect" id="btnImprimir"><i class="material-icons" aria-hidden="true">picture_as_pdf</i> Imprimir PDF</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>

        <div class="card">
            <div class="header">
                <h2>Resultados</h2>
            </div>
            <div class="body">
                <div class="table-responsive">
                    <table class="table table-bordered table-striped" id="tablaReportes">
                        <thead id="cabeceraReporte"></thead>
                        <tbody id="cuerpoReporte"></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</section>

<script src="public/js/reportes.js?v=3"></script>
<link rel="stylesheet" href="public/css/home.css?v=2">
<style>
    .txt-error {
        display: none;
        color: #f44336;
        font-size: 12px;
        margin-top: 5px;
        font-weight: 500;
        animation: cliente-error-entrada .2s ease-out;
    }
    .cliente-input-error {
        border-bottom: 2px solid #f44336 !important;
        box-shadow: 0 1px 0 0 #f44336 !important;
    }
    .cliente-input-success {
        border-bottom: 2px solid #4caf50 !important;
        box-shadow: 0 1px 0 0 #4caf50 !important;
    }
    @keyframes cliente-error-entrada {
        from { opacity: 0; transform: translateY(-4px); }
        to { opacity: 1; transform: translateY(0); }
    }
</style>
<section class="content">
    <div class="container-fluid">
        <div class="bloque-encabezado">
            <h2>Gestión de Clientes</h2>
        </div>
        <div class="row clearfix">
            <div class="col-lg-12 col-md-12 col-sm-12 col-xs-12">
                <div class="card">
                    <div class="header" style="display:flex; justify-content:flex-end; align-items:center; padding:15px 20px;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <button type="button" class="btn btn-success waves-effect" data-toggle="modal" data-target="#modal" id="abrirModal">
                                <i class="material-icons">add</i> Nuevo cliente
                            </button>
                        </div>
                    </div>
                    <div class="body">
                        <div class="table-responsive clientes-tabla-wrapper">
                            <table class="table table-bordered table-striped table-hover" id="tablaclientes" style="width:100%">
                                <thead>
                                    <tr>
                                        <th>id</th>
                                        <th>Cédula</th>
                                        <th>Nombre</th>
                                        <th>Apellido</th>
                                        <th>Sexo</th>
                                        <th>Parroquía</th>
                                        <th>Municipio</th>
                                        <th>Estado</th>
                                        <th>Dirección</th>
                                        <th>Fecha Creación</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

<?php include 'app/views/page/clientes/modal.php'; ?>
<script src="public/js/validaciones.js?v=2"></script>
<script src="public/js/cliente.js?v=8"></script> 

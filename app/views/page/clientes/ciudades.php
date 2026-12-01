<link rel="stylesheet" href="public/css/home.css?v=2">
<section class="content">
    <div class="container-fluid">
        <div class="bloque-encabezado">
            <h2>Gestión de Ciudades</h2>
        </div>
        <div class="row clearfix">
            <div class="col-lg-12 col-md-12 col-sm-12 col-xs-12">
                <div class="card">
                    <div class="header" style="display:flex; justify-content:flex-end; align-items:center; padding:15px 20px;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <button type="button" class="btn btn-success waves-effect boton-agregar" data-toggle="modal" data-target="#modalCiudad">
                                <i class="material-icons">add</i> Nueva ciudad
                            </button>
                        </div>
                    </div>
                    <div class="body">
                        <div class="table-responsive">
                            <table class="table table-bordered table-striped table-hover" id="tablaCiudades" style="width:100%">
                                <thead>
                                    <tr>
                                        <th>id</th>
                                        <th>Parroquía</th>
                                        <th>Municipio</th>
                                        <th>Estado</th>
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
<script src="public/js/ubicacion.js?v=2"></script>

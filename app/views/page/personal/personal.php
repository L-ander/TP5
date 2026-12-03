<link rel="stylesheet" href="public/css/home.css?v=2">
<link rel="stylesheet" href="public/css/personal.css"> 
<section class="content">
    <div class="container-fluid">
        <div class="bloque-encabezado">
            <h2>Gestión de Personal</h2>
        </div>
        
        <div class="row clearfix">
            <div class="col-lg-12">
                <div class="card">
                    <div class="header" style="display: flex; justify-content: space-between; align-items: center; padding: 15px 20px;">
                        
                        <ul class="nav nav-tabs tab-nav-right" role="tablist" style="border-bottom: none;">
                            <li role="presentation" class="active">
                                <a href="#tab_todos" data-toggle="tab" style="color:white; font-weight:bold;">
                                    <i class="material-icons">badge</i> TODOS
                                </a>
                            </li>
                            <li role="presentation">
                                <a href="#tab_staff" data-toggle="tab" style="color:white; font-weight:bold;">
                                    <i class="material-icons">people</i> Listado de Vendedores
                                </a>
                            </li>
                        </ul>
                        
                        <button type="button" class="btn btn-success waves-effect" title="Nuevo Personal">
                            <i class="material-icons">add</i> Nuevo personal
                        </button>
                    </div>

                    <div class="body tab-content">
                        
                        <div role="tabpanel" class="tab-pane fade in active" id="tab_todos">
                            <div class="table-responsive">
                                <!-- ID único en la tabla entera -->
                                <table id="tablaPersonal" class="table table-bordered table-striped table-hover dataTable" style="width:100%">
                                    <thead>
                                        <tr>
                                            <th>Cédula</th>
                                            <th>Nombre Completo</th>
                                            <th>Teléfono</th>
                                            <th>Tipo Personal</th>
                                            <th>Status</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                        </div>

                        <div role="tabpanel" class="tab-pane fade" id="tab_staff">
                            <div class="table-responsive">
                                <!-- ID único en la tabla entera -->
                                <table id="tablaPersonalStaff" class="table table-bordered table-striped table-hover dataTable" style="width:100%">
                                    <thead>
                                        <tr>
                                            <th>Cédula</th>
                                            <th>Nombre Completo</th>
                                            <th>Teléfono</th>
                                            <th>Tipo Personal</th>
                                            <th>Status</th>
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
    </div>
</section>

<?php include 'app/views/page/personal/modales.php'; ?>
<script src="public/js/validaciones.js?v=6"></script>
<script src="public/js/personal.js?v=3"></script>
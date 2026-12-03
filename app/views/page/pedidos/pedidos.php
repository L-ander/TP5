<link rel="stylesheet" href="public/css/home.css?v=2">
<section class="content">
    <div class="container-fluid">
        <div class="bloque-encabezado">
            <h2>Gestión de Pedidos</h2>
        </div>

        <div class="row clearfix">
            <div class="col-lg-12 col-md-12 col-sm-12 col-xs-12">
                <div class="card">
                    <div class="header" style="display:flex; justify-content:space-between; align-items:center; padding:15px 20px;">
                        <ul class="nav nav-tabs tab-nav-right" role="tablist" style="border-bottom:none;">
                            <li role="presentation" class="active">
                                <a href="#tab_pedidos" data-toggle="tab" style="color:white; font-weight:bold;">
                                    <i class="material-icons">receipt</i> PEDIDOS
                                </a>
                            </li>
                        </ul>
                        <button type="button" class="btn btn-success waves-effect" id="btnNuevoPedido">
                            <i class="material-icons">add</i> Nuevo pedido
                        </button>
                    </div>

                    <div class="body tab-content">
                        <div role="tabpanel" class="tab-pane fade in active" id="tab_pedidos">
                            <div class="body table-responsive">
                                <table class="table" id="tablaPedidos">
                                    <thead>
                                        <tr>
                                            <th>Codigo</th>
                                            <th>Cliente</th>
                                            <th>Vendedor</th>
                                            <th>Fecha</th>
                                            <th>Productos</th>
                                            <th>Total</th>
                                            <th>Estatus</th>
                                            <th>Opciones</th>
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

<div class="modal fade" id="modalPedido" tabindex="-1" role="dialog">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header modal-col-grey">
                <h4 class="modal-title" id="tituloFormularioPedido">Nuevo pedido</h4>
            </div>
            <div class="modal-body">
                <form id="formPedido">
                    <input type="hidden" id="id_pedido">
                    <input type="hidden" id="id_estatus" value="1">

                    <div class="row">
                        <div class="col-md-4">
                            <div class="form-group">
                                <label for="buscar_cliente">Cliente</label>
                                <input type="text" class="form-control buscar-catalogo-pedido" name="id_cliente"
                                       id="buscar_cliente" data-tipo="cliente" data-hidden="#id_cliente"
                                       list="lista_clientes" placeholder="Escribe para buscar cliente..." autocomplete="off">
                                <input type="hidden" id="id_cliente">
                                <datalist id="lista_clientes"></datalist>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="form-group">
                                <label for="buscar_vendedor">Vendedor</label>
                                <input type="text" class="form-control buscar-catalogo-pedido" name="id_vendedor"
                                       id="buscar_vendedor" data-tipo="vendedor" data-hidden="#id_vendedor"
                                       list="lista_vendedores" placeholder="Escribe para buscar vendedor..." autocomplete="off">
                                <input type="hidden" id="id_vendedor">
                                <datalist id="lista_vendedores"></datalist>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="form-group">
                                <label for="fecha">Fecha</label>
                                <input type="date" class="form-control" name="fecha_pedido" id="fecha" >
                            </div>
                        </div>
                    </div>

                    <h4>Detalle del pedido</h4>
                    
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label for="buscar_producto">Producto</label>
                                <input type="text" class="form-control buscar-catalogo-pedido" name="id_producto"
                                       id="buscar_producto" data-tipo="producto" data-hidden="#id_producto"
                                       list="lista_productos" placeholder="Escribe para buscar producto..." autocomplete="off">
                                <input type="hidden" id="id_producto">
                                <datalist id="lista_productos"></datalist>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="form-group">
                                <label for="cantidad">Cantidad</label>
                                <div class="form-line">
                                    <input type="number" class="form-control" name="cantidad" id="cantidad" inputmode="numeric" min="1" max="999999999" step="1" maxlength="9" value="1">
                                </div>

                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="form-group">
                                <label for="precio_unitario">Precio</label>
                                <input type="number" class="form-control" id="precio_unitario" readonly>
                            </div>
                        </div>
                    </div>

                    <div class="form-group">
                        <button type="button" class="btn btn-primary" id="btnAgregarItem">Agregar producto</button>
                    </div>

                    <div class="table-responsive">
                        <table class="table table-bordered table-striped table-hover">
                            <thead>
                                <tr>
                                    <th>Producto</th>
                                    <th>Cantidad</th>
                                    <th>Precio</th>
                                    <th>Subtotal</th>
                                    <th>Opciones</th>
                                </tr>
                            </thead>
                            <tbody id="tablaDetallePedido"></tbody>
                        </table>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="submit" form="formPedido" class="btn btn-success waves-effect" id="btnGuardarPedido">Guardar</button>
                <button type="button" class="btn btn-danger waves-effect" data-dismiss="modal">Cerrar</button>
            </div>
        </div>
    </div>
</div>

<script src="public/js/validaciones.js?v=7"></script>
<script src="public/js/pedidos.js?v=27"></script>
<!-- Fase 1: formularios de alta y edición de productos -->
<div class="modal fade" id="modalProducto" tabindex="-1" role="dialog" style="display: none;">
    <div class="modal-dialog modal-lg" role="document"> <div class="modal-content">
            <div class="modal-header modal-col-grey">
                <h4 class="modal-title" id="defaultModalLabel"> Agregar Producto </h4>
            </div>
            <div class="modal-body">
                <form id="formulario">
                    <div class="row"> <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">shopping_basket</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control" placeholder="Nombre" id="nombre" name="nombre">
                                </div>
                            </div>
                        </div>

                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">list</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control buscar-catalogo" id="buscar_linea" name="id_linea"
                                           data-tipo="linea" data-hidden="#id_linea" list="lista_lineas"
                                           placeholder="Escribir para buscar línea..." autocomplete="off">
                                    <input type="hidden" id="id_linea">
                                    <datalist id="lista_lineas"></datalist>
                                </div>
                            </div>
                        </div>

                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">line_weight</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control buscar-catalogo" id="buscar_presentacion" name="presentacion"
                                           data-tipo="presentacion" data-hidden="#presentacion" list="lista_presentaciones"
                                           placeholder="Escribir para buscar presentación..." autocomplete="off">
                                    <input type="hidden" id="presentacion">
                                    <datalist id="lista_presentaciones"></datalist>
                                </div>
                            </div>
                        </div>

                    </div> <div class="row"> <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">straighten</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control buscar-catalogo" id="buscar_medida" name="id_medida"
                                           data-tipo="medida" data-hidden="#id_medida" list="lista_medidas"
                                           placeholder="Escribir para buscar unidad..." autocomplete="off">
                                    <input type="hidden" id="id_medida">
                                    <datalist id="lista_medidas"></datalist>
                                </div>
                            </div>
                        </div>

                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">attach_money</i>
                                </span>
                                <div class="form-line">
                                    <input type="number" class="form-control" placeholder="Precio" id="precio" name="precio">
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-success waves-effect" id="guardar"> Guardar </button>
                <button type="button" class="btn btn-danger waves-effect" data-dismiss="modal" id="cerrar"> Cerrar </button>
            </div>
        </div>
    </div>
</div>

<!-- Fase 2: formulario de edición de producto -->

<div class="modal fade" id="modalEditarProducto" tabindex="-1" role="dialog" style="display: none;">
    <div class="modal-dialog modal-lg" role="document"> <div class="modal-content">
            <div class="modal-header modal-col-grey">
                <h4 class="modal-title" id="defaultModalLabel"> Editar Producto </h4>
            </div>
            <div class="modal-body">
                <form id="formularioEditar">
                    <input type="hidden" id="idProducto">

                    <div class="row">
                        
                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">shopping_basket</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control" placeholder="Nombre" id="nombreEditar" name="nombre">
                                </div>
                            </div>
                        </div>

                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">list</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control buscar-catalogo" id="buscar_lineaEditar" name="id_linea"
                                           data-tipo="linea" data-hidden="#id_lineaEditar" list="lista_lineasEditar"
                                           placeholder="Escribir para buscar línea..." autocomplete="off">
                                    <input type="hidden" id="id_lineaEditar">
                                    <datalist id="lista_lineasEditar"></datalist>
                                </div>
                            </div>
                        </div>

                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">line_weight</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control buscar-catalogo" id="buscar_presentacionEditar" name="presentacion"
                                           data-tipo="presentacion" data-hidden="#presentacionEditar" list="lista_presentacionesEditar"
                                           placeholder="Escribir para buscar presentación..." autocomplete="off">
                                    <input type="hidden" id="presentacionEditar">
                                    <datalist id="lista_presentacionesEditar"></datalist>
                                </div>
                            </div>
                        </div>

                    </div> <div class="row">
                        
                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">straighten</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control buscar-catalogo" id="buscar_medidaEditar" name="id_medida"
                                           data-tipo="medida" data-hidden="#id_medidaEditar" list="lista_medidasEditar"
                                           placeholder="Escribir para buscar unidad..." autocomplete="off">
                                    <input type="hidden" id="id_medidaEditar">
                                    <datalist id="lista_medidasEditar"></datalist>
                                </div>
                            </div>
                        </div>

                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">attach_money</i>
                                </span>
                                <div class="form-line">
                                    <input type="number" class="form-control" placeholder="Precio" id="precioEditar" name="precio">
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-success waves-effect" id="editar"> Editar </button>
                <button type="button" class="btn btn-danger waves-effect" data-dismiss="modal" id="cerrarEditar"> Cerrar </button>
            </div>
        </div>
    </div>
</div>




--------------------------------------------------------------------------------------------------------------------------
<div class="modal fade" id="modalCategoria" tabindex="-1" role="dialog" style="display: none;">
    <div class="modal-dialog modal-lg" role="document"> <div class="modal-content">
            <div class="modal-header modal-col-grey">
                <h4 class="modal-title" id="defaultModalLabel"> Agregar Linea de Producto </h4>
            </div>
            <div class="modal-body">
                <form id="formularioPresentacion">


                
                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">list</i>
                                </span>
                                <div class="form-line">
                                    <select class="form-control" id="id_subcategoria" name="id_subcategoria">
                                        <option value="">-- Seleccione Línea --</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                    <div class="row"> <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">shopping_basket</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control" placeholder="Nombre" id="nombrePresentacion" name="nombre">
                                </div>
                            </div>
                        </div>


                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-success waves-effect" id="guardarPresentacion"> Guardar </button>
                <button type="button" class="btn btn-danger waves-effect" data-dismiss="modal" id="cerrarPresentacion"> Cerrar </button>
            </div>
        </div>
    </div>
</div>

<!-- Fase 3: formularios de gestión de líneas de producto -->

<div class="modal fade" id="modalEditarCategoria" tabindex="-1" role="dialog" style="display: none;">
    <div class="modal-dialog modal-lg" role="document"> <div class="modal-content">
            <div class="modal-header modal-col-grey">
                <h4 class="modal-title" id="defaultModalLabel"> Editar Categoria </h4>
            </div>
            <div class="modal-body">
                <form id="formEditarSubcategoria">
                    <input type="hidden" id="idLinea" name="idLinea">

                    <div class="row">



                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">list</i>
                                </span>
                                <div class="form-line">
                                    <select class="form-control" id="id_subcategoriaEditar" name="id_subcategoria">
                                        <option value="">-- Seleccione Línea --</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-4">
                            <div class="input-group">
                                <span class="input-group-addon">
                                    <i class="material-icons">shopping_basket</i>
                                </span>
                                <div class="form-line">
                                    <input type="text" class="form-control" placeholder="Nombre" id="nombreEditarSubcategoria" name="nombre">
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-success waves-effect" id="editarSubcategoria"> Editar </button>
                <button type="button" class="btn btn-danger waves-effect" data-dismiss="modal" id="cerrarEditarSubcategoria"> Cerrar </button>
            </div>
        </div>
    </div>
</div>
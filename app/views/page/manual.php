<?php
$manualId = '1wcffbxyVwuighFbm55aopHuFx4zwpiOP';
$manualPreviewUrl = 'https://drive.google.com/file/d/' . $manualId . '/preview';
$manualViewUrl = 'https://drive.google.com/file/d/' . $manualId . '/view?usp=sharing';
$manualDownloadUrl = 'https://drive.google.com/uc?export=download&id=' . $manualId;
?>
<section class="content">
    <div class="container-fluid">
        <div class="bloque-encabezado">
            <h2>Manual de usuario</h2>
        </div>

        <div class="card">
            <div class="header">
                <h2>Consulta y descarga del manual</h2>
            </div>
            <div class="body">
                <p>Consulta el manual en esta página o abre y descarga el archivo desde Google Drive.</p>
                <p>
                    <a class="btn btn-primary waves-effect" href="<?php echo htmlspecialchars($manualViewUrl, ENT_QUOTES, 'UTF-8'); ?>" target="_blank" rel="noopener noreferrer">
                        Abrir en Google Drive
                    </a>
                    <a class="btn btn-success waves-effect" href="<?php echo htmlspecialchars($manualDownloadUrl, ENT_QUOTES, 'UTF-8'); ?>" target="_blank" rel="noopener noreferrer">
                        Descargar manual
                    </a>
                </p>
                <div style="height: 75vh; min-height: 480px;">
                    <iframe
                        src="<?php echo htmlspecialchars($manualPreviewUrl, ENT_QUOTES, 'UTF-8'); ?>"
                        title="Manual de usuario"
                        width="100%"
                        height="100%"
                        style="border: 1px solid #ddd;"
                        allow="autoplay"
                        allowfullscreen>
                    </iframe>
                </div>
            </div>
        </div>
    </div>
</section>

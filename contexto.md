# Agenda

La agenda registra eventos por nombre y los muestra en una lista. El formulario solicita únicamente el nombre.

Cada fila tiene un lápiz para editar el nombre en el mismo lugar y un tacho para borrar el evento. Durante la edición, el botón de disquete guarda los cambios. También se puede guardar con Enter.

La lista se guarda en el navegador con la clave `agenda.eventos` de `localStorage`. Los eventos anteriores siguen apareciendo por nombre.

Cada fila tiene un asa para arrastrar el evento con el ratón o con el dedo. Con el foco en el asa, las flechas arriba y abajo también cambian su posición. El nuevo orden se conserva al recargar la página.

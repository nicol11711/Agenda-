const formulario = document.querySelector("#formulario-evento");
const nombre = document.querySelector("#nombre");
const lista = document.querySelector("#lista-eventos");
const listaVacia = document.querySelector("#lista-vacia");
const aviso = document.querySelector("#aviso");

const clave = "agenda.eventos";
const eventos = cargarEventos();

// Conserva los eventos guardados, incluidos los registros de versiones anteriores.
function cargarEventos() {
    try {
        const datos = JSON.parse(localStorage.getItem(clave));
        return Array.isArray(datos) ? datos : [];
    } catch {
        return [];
    }
}

function guardarEventos(mensaje) {
    try {
        localStorage.setItem(clave, JSON.stringify(eventos));
        aviso.textContent = mensaje;
    } catch {
        aviso.textContent = mensaje + " El navegador solo pudo conservar el cambio en esta sesión.";
    }
}

function prepararCampo(campo) {
    campo.addEventListener("input", () => campo.setCustomValidity(""));
}

function leerNombre(campo) {
    const titulo = campo.value.trim();
    campo.setCustomValidity(titulo ? "" : "Escribe el nombre del evento.");
    return campo.reportValidity() ? titulo : "";
}

function crearBoton(icono, etiqueta, tipo = "button") {
    const boton = document.createElement("button");
    boton.type = tipo;
    boton.className = "boton-icono";
    boton.textContent = icono;
    boton.title = etiqueta;
    boton.setAttribute("aria-label", etiqueta);
    return boton;
}

// Mantiene sincronizados el orden de la lista y el de los eventos guardados.
function moverFila(fila, evento, referencia) {
    if (referencia === fila || referencia === fila.nextElementSibling) return;

    const asa = fila.querySelector(".asa-evento");
    const recuperarFoco = document.activeElement === asa;
    lista.insertBefore(fila, referencia);
    eventos.splice(eventos.indexOf(evento), 1);
    const posicion = Array.from(lista.children).indexOf(fila);
    eventos.splice(posicion, 0, evento);
    guardarEventos(`Evento movido a la posición ${posicion + 1} de ${eventos.length}.`);
    if (recuperarFoco) asa.focus({ preventScroll: true });
}

function activarAsa(asa, fila, evento) {
    let arrastre;

    // Captura el puntero en la lista para admitir ratón y pantallas táctiles.
    asa.addEventListener("pointerdown", (accion) => {
        if (accion.button !== 0 || !accion.isPrimary) return;

        asa.focus({ preventScroll: true });
        lista.setPointerCapture(accion.pointerId);
        arrastre = { id: accion.pointerId, inicio: accion.clientY, referencia: fila };
        lista.addEventListener("pointermove", marcarDestino);
        lista.addEventListener("pointerup", finalizarArrastre);
        lista.addEventListener("lostpointercapture", finalizarArrastre);
        accion.preventDefault();
    });

    function marcarDestino(accion) {
        if (arrastre?.id !== accion.pointerId) return;
        if (!arrastre.activo && Math.abs(accion.clientY - arrastre.inicio) < 5) return;

        arrastre.activo = true;
        fila.classList.add("fila-arrastrada");
        arrastre.referencia?.classList.remove("destino-reordenar");
        arrastre.referencia = Array.from(lista.children).find((elemento) => {
            if (elemento === fila) return false;
            const rect = elemento.getBoundingClientRect();
            return accion.clientY < rect.top + rect.height / 2;
        }) || null;
        arrastre.referencia?.classList.add("destino-reordenar");
        lista.classList.toggle("destino-final", arrastre.referencia === null);
    }

    function finalizarArrastre(accion) {
        if (arrastre?.id !== accion.pointerId) return;

        if (accion.type === "pointerup") marcarDestino(accion);
        if (arrastre.activo && accion.type === "pointerup") {
            moverFila(fila, evento, arrastre.referencia);
        }
        arrastre.referencia?.classList.remove("destino-reordenar");
        fila.classList.remove("fila-arrastrada");
        lista.classList.remove("destino-final");
        arrastre = null;
        lista.removeEventListener("pointermove", marcarDestino);
        lista.removeEventListener("pointerup", finalizarArrastre);
        lista.removeEventListener("lostpointercapture", finalizarArrastre);
    }

    asa.addEventListener("keydown", (accion) => {
        if (accion.key === "ArrowUp") {
            accion.preventDefault();
            if (fila.previousElementSibling) moverFila(fila, evento, fila.previousElementSibling);
        }
        if (accion.key === "ArrowDown") {
            accion.preventDefault();
            if (fila.nextElementSibling) moverFila(fila, evento, fila.nextElementSibling.nextElementSibling);
        }
    });
}

function crearFila(evento) {
    const fila = document.createElement("li");
    const titulo = document.createElement("strong");
    const editar = crearBoton("✏️", "Editar evento");
    const borrar = crearBoton("🗑️", "Borrar evento");
    titulo.className = "nombre-evento";
    titulo.textContent = evento.nombre;
    const asa = crearBoton("⠿", "Reordenar evento. Arrastra o usa las flechas arriba y abajo");
    asa.classList.add("asa-evento");
    activarAsa(asa, fila, evento);
    fila.append(asa, titulo, editar, borrar);

    // El formulario de edición ocupa el lugar del nombre en la misma fila.
    editar.addEventListener("click", () => {
        const editor = document.createElement("form");
        const campo = document.createElement("input");
        const guardar = crearBoton("💾", "Guardar cambios", "submit");
        editor.className = "editor-evento";
        campo.type = "text";
        campo.required = true;
        campo.maxLength = nombre.maxLength;
        campo.value = evento.nombre;
        campo.setAttribute("aria-label", "Nombre del evento");
        prepararCampo(campo);
        editor.append(campo, guardar);
        editor.addEventListener("submit", (accion) => {
            accion.preventDefault();
            const nuevoNombre = leerNombre(campo);
            if (!nuevoNombre) return;

            evento.nombre = nuevoNombre;
            titulo.textContent = nuevoNombre;
            editor.remove();
            titulo.hidden = false;
            editar.hidden = false;
            guardarEventos("Evento actualizado.");
            editar.focus();
        });

        titulo.hidden = true;
        editar.hidden = true;
        titulo.before(editor);
        campo.focus();
        campo.select();
    });

    borrar.addEventListener("click", () => {
        const filaVecina = fila.nextElementSibling || fila.previousElementSibling;
        eventos.splice(eventos.indexOf(evento), 1);
        fila.remove();
        listaVacia.hidden = eventos.length > 0;
        guardarEventos("Evento borrado.");
        const siguienteControl = filaVecina?.querySelector("input, button:not([hidden])") || nombre;
        siguienteControl.focus();
    });

    return fila;
}

prepararCampo(nombre);
formulario.addEventListener("submit", (accion) => {
    accion.preventDefault();
    const titulo = leerNombre(nombre);
    if (!titulo) return;

    const evento = { nombre: titulo };
    eventos.push(evento);
    lista.append(crearFila(evento));
    listaVacia.hidden = true;
    formulario.reset();
    guardarEventos("Evento agregado.");
    nombre.focus();
});

lista.replaceChildren(...eventos.map(crearFila));
listaVacia.hidden = eventos.length > 0;

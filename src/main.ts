const CINEMA_ROWS: number = 8;
const CINEMA_COLUMNS: number = 10;

/** Crea una matriz de 8 filas y 10 columnas con todos los asientos libres en 0. */
function initializeSeats(): number[][] {
  return Array.from({ length: CINEMA_ROWS }, (): number[] =>
    Array.from({ length: CINEMA_COLUMNS }, (): number => 0)
  );
}

/** Muestra cada asiento como L (libre) o X (ocupado), con filas y columnas numeradas. */
function displaySeats(seats: number[][]): void {
  console.log("Estado de la sala:");
  console.log(`     ${Array.from({ length: CINEMA_COLUMNS }, (_, column: number): string => String(column + 1).padStart(2, " ")).join(" ")}`);

  seats.forEach((row: number[], rowIndex: number): void => {
    const rowLabel: string = String(rowIndex + 1).padStart(2, " ");
    const displayedRow: string = row
      .map((seat: number): string => (seat === 1 ? " X" : " L"))
      .join(" ");

    console.log(`Fila ${rowLabel}: ${displayedRow}`);
  });
}

/** Reserva una posición si está dentro del rango y disponible; informa éxito o fallo. */
function reserveSeat(seats: number[][], rowNumber: number, columnNumber: number): string {
  if (
    rowNumber < 1 ||
    rowNumber > CINEMA_ROWS ||
    columnNumber < 1 ||
    columnNumber > CINEMA_COLUMNS
  ) {
    return `Error: la posición Fila ${rowNumber}, Columna ${columnNumber} está fuera de rango.`;
  }

  const rowIndex: number = rowNumber - 1;
  const columnIndex: number = columnNumber - 1;

  if (seats[rowIndex][columnIndex] === 1) {
    return `Error: el asiento Fila ${rowNumber}, Columna ${columnNumber} ya está ocupado.`;
  }

  seats[rowIndex][columnIndex] = 1;
  return `Éxito: el asiento Fila ${rowNumber}, Columna ${columnNumber} fue reservado.`;
}

/** Cuenta los asientos ocupados y libres y devuelve [ocupados, disponibles]. */
function countSeats(seats: number[][]): number[] {
  let occupiedSeats: number = 0;

  seats.forEach((row: number[]): void => {
    row.forEach((seat: number): void => {
      if (seat === 1) {
        occupiedSeats += 1;
      }
    });
  });

  const availableSeats: number = CINEMA_ROWS * CINEMA_COLUMNS - occupiedSeats;
  return [occupiedSeats, availableSeats];
}

/** Muestra el conteo final de asientos ocupados y disponibles. */
function displaySeatCounts(seats: number[][]): void {
  const seatCounts: number[] = countSeats(seats);
  console.log(`Asientos ocupados: ${seatCounts[0]}`);
  console.log(`Asientos disponibles: ${seatCounts[1]}`);
}

/** Busca el primer par de asientos libres contiguos horizontalmente y devuelve sus posiciones. */
function findContiguousSeats(seats: number[][]): number[][] {
  for (let rowIndex: number = 0; rowIndex < CINEMA_ROWS; rowIndex += 1) {
    for (let columnIndex: number = 0; columnIndex < CINEMA_COLUMNS - 1; columnIndex += 1) {
      if (seats[rowIndex][columnIndex] === 0 && seats[rowIndex][columnIndex + 1] === 0) {
        return [
          [rowIndex + 1, columnIndex + 1],
          [rowIndex + 1, columnIndex + 2]
        ];
      }
    }
  }

  return [];
}

/** Muestra el resultado de la búsqueda de asientos contiguos. */
function displayContiguousSeatsResult(seats: number[][]): void {
  const contiguousSeats: number[][] = findContiguousSeats(seats);

  if (contiguousSeats.length === 0) {
    console.log("No hay dos asientos libres contiguos disponibles.");
  } else {
    const firstSeat: number[] = contiguousSeats[0];
    const secondSeat: number[] = contiguousSeats[1];
    console.log(
      `Primer par contiguo: Fila ${firstSeat[0]}, Columna ${firstSeat[1]} y Fila ${secondSeat[0]}, Columna ${secondSeat[1]}.`
    );
  }
}

/** Crea y actualiza la interfaz web reutilizando la matriz y las funciones de reserva. */
function createWebInterface(): void {
  void import("./style.css");

  const cinemaSeats: number[][] = initializeSeats();
  document.body.innerHTML = `
    <main class="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6">
      <section class="mb-6">
        <p class="text-sm font-semibold uppercase text-emerald-700">Sala principal</p>
        <h1 class="mt-1 text-3xl font-bold text-slate-950">Reserva de asientos</h1>
      </section>

      <section class="mb-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <p class="text-sm text-slate-500">Ocupados</p>
          <p id="occupied-count" class="text-2xl font-bold text-slate-950">0</p>
        </div>
        <div>
          <p class="text-sm text-slate-500">Disponibles</p>
          <p id="available-count" class="text-2xl font-bold text-emerald-700">80</p>
        </div>
      </section>

      <section class="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
        <div class="mb-5 border-b-4 border-slate-700 pb-2 text-center text-sm font-semibold text-slate-700">PANTALLA</div>
        <div class="overflow-x-auto">
          <div id="seat-map" class="mx-auto grid w-max grid-cols-[28px_repeat(10,44px)] gap-2" aria-label="Mapa de asientos"></div>
        </div>
        <div class="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <button id="find-seats-button" type="button" class="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Buscar par contiguo</button>
          <div class="flex gap-4 text-sm text-slate-600">
            <span><strong class="text-emerald-700">L</strong> Libre</span>
            <span><strong class="text-red-700">X</strong> Ocupado</span>
          </div>
        </div>
      </section>

      <p id="status-message" class="mt-4 min-h-6 text-sm font-semibold text-slate-700" role="status">Selecciona un asiento disponible.</p>
    </main>
  `;

  const seatMap: HTMLElement | null = document.querySelector<HTMLElement>("#seat-map");
  const occupiedCount: HTMLElement | null = document.querySelector<HTMLElement>("#occupied-count");
  const availableCount: HTMLElement | null = document.querySelector<HTMLElement>("#available-count");
  const statusMessage: HTMLElement | null = document.querySelector<HTMLElement>("#status-message");
  const findSeatsButton: HTMLButtonElement | null = document.querySelector<HTMLButtonElement>("#find-seats-button");

  /** Refresca el mapa visual y los totales a partir de la matriz actual. */
  function renderSeatMap(): void {
    if (!seatMap || !occupiedCount || !availableCount) {
      return;
    }

    seatMap.replaceChildren();

    const columnHeader: HTMLSpanElement = document.createElement("span");
    columnHeader.className = "text-xs font-semibold text-slate-500";
    seatMap.appendChild(columnHeader);

    for (let columnNumber: number = 1; columnNumber <= CINEMA_COLUMNS; columnNumber += 1) {
      const header: HTMLSpanElement = document.createElement("span");
      header.className = "grid h-7 place-items-center text-xs font-semibold text-slate-500";
      header.textContent = String(columnNumber);
      seatMap.appendChild(header);
    }

    for (let rowIndex: number = 0; rowIndex < CINEMA_ROWS; rowIndex += 1) {
      const rowHeader: HTMLSpanElement = document.createElement("span");
      rowHeader.className = "grid h-11 place-items-center text-xs font-bold text-slate-500";
      rowHeader.textContent = String(rowIndex + 1);
      seatMap.appendChild(rowHeader);

      for (let columnIndex: number = 0; columnIndex < CINEMA_COLUMNS; columnIndex += 1) {
        const rowNumber: number = rowIndex + 1;
        const columnNumber: number = columnIndex + 1;
        const isOccupied: boolean = cinemaSeats[rowIndex][columnIndex] === 1;
        const seatButton: HTMLButtonElement = document.createElement("button");

        seatButton.type = "button";
        seatButton.className = isOccupied
          ? "h-11 w-11 rounded-md border border-red-700 bg-red-700 text-sm font-bold text-white"
          : "h-11 w-11 rounded-md border border-emerald-600 bg-emerald-50 text-sm font-bold text-emerald-700 hover:bg-emerald-100";
        seatButton.textContent = isOccupied ? "X" : "L";
        seatButton.setAttribute("aria-label", `Fila ${rowNumber}, columna ${columnNumber}, ${isOccupied ? "ocupado" : "libre"}`);
        seatButton.title = `Fila ${rowNumber}, columna ${columnNumber}`;

        seatButton.addEventListener("click", (): void => {
          if (!statusMessage) {
            return;
          }

          statusMessage.textContent = reserveSeat(cinemaSeats, rowNumber, columnNumber);
          renderSeatMap();
        });

        seatMap.appendChild(seatButton);
      }
    }

    const seatCounts: number[] = countSeats(cinemaSeats);
    occupiedCount.textContent = String(seatCounts[0]);
    availableCount.textContent = String(seatCounts[1]);
  }

  if (findSeatsButton && statusMessage) {
    findSeatsButton.addEventListener("click", (): void => {
      const contiguousSeats: number[][] = findContiguousSeats(cinemaSeats);

      if (contiguousSeats.length === 0) {
        statusMessage.textContent = "No hay dos asientos libres contiguos disponibles.";
      } else {
        const firstSeat: number[] = contiguousSeats[0];
        const secondSeat: number[] = contiguousSeats[1];
        statusMessage.textContent = `Primer par contiguo disponible: Fila ${firstSeat[0]}, Columna ${firstSeat[1]} y Fila ${secondSeat[0]}, Columna ${secondSeat[1]}.`;
      }
    });
  }

  renderSeatMap();
}

if (typeof document === "undefined") {
  console.log("PRUEBAS DEL SISTEMA DE RESERVAS");

  console.log("\nEscenario 1 - Sala vacía");
  const emptySeats: number[][] = initializeSeats();
  displaySeats(emptySeats);
  displaySeatCounts(emptySeats);
  displayContiguousSeatsResult(emptySeats);

  console.log("\nEscenario 2 - Sala parcialmente ocupada");
  const partiallyOccupiedSeats: number[][] = initializeSeats();
  console.log(reserveSeat(partiallyOccupiedSeats, 2, 4));
  console.log(reserveSeat(partiallyOccupiedSeats, 2, 5));
  console.log(reserveSeat(partiallyOccupiedSeats, 6, 8));
  console.log(reserveSeat(partiallyOccupiedSeats, 2, 4));
  console.log(reserveSeat(partiallyOccupiedSeats, 9, 3));
  displaySeats(partiallyOccupiedSeats);
  displaySeatCounts(partiallyOccupiedSeats);
  displayContiguousSeatsResult(partiallyOccupiedSeats);

  console.log("\nEscenario 3 - Sala casi llena con asientos sueltos");
  const almostFullSeats: number[][] = Array.from(
    { length: CINEMA_ROWS },
    (_row: unknown, rowIndex: number): number[] =>
      Array.from(
        { length: CINEMA_COLUMNS },
        (_column: unknown, columnIndex: number): number =>
          (rowIndex + columnIndex) % 2 === 0 ? 1 : 0
      )
  );
  displaySeats(almostFullSeats);
  displaySeatCounts(almostFullSeats);
  displayContiguousSeatsResult(almostFullSeats);

  console.log("\nEscenario 4 - Sala completamente llena");
  const fullyOccupiedSeats: number[][] = Array.from(
    { length: CINEMA_ROWS },
    (): number[] => Array.from({ length: CINEMA_COLUMNS }, (): number => 1)
  );
  displaySeats(fullyOccupiedSeats);
  displaySeatCounts(fullyOccupiedSeats);
  displayContiguousSeatsResult(fullyOccupiedSeats);
} else {
  createWebInterface();
}

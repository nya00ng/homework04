// Select DOM elements (no functionality implemented yet)
const container = document.querySelector('.container');
const cellDisplay = document.querySelector('.cell-display');
const exportBtn = document.getElementById('exportBtn');
const excelImportBtn = document.getElementById('excelImportBtn');
const excelImportInput = document.getElementById('excelImportInput');
const sheet = document.getElementById('sheet');

// Sheet data structure (mutable)
let columns = ["A","B","C","D","E","F","G","H","I"];
let rowCount = 9;

// Create a 9x9 2D array initialized with empty strings
let sheetData = Array.from({ length: rowCount }, () =>
	Array.from({ length: columns.length }, () => "")
);

// localStorage key
const STORAGE_KEY = 'excel_sheet_state';

function saveState() {
	try {
		const payload = { columns, sheetData };
		localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
	} catch (e) {
		console.warn('Failed to save state', e);
	}
}

function loadState() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return false;
		const parsed = JSON.parse(raw);
		if (!parsed || !Array.isArray(parsed.columns) || !Array.isArray(parsed.sheetData)) return false;
		// apply columns
		columns = parsed.columns.slice();
		// apply sheetData (ensure it's rectangular)
		const data = parsed.sheetData.map(row => Array.isArray(row) ? row.slice() : []);
		// normalize each row length
		for (let r = 0; r < data.length; r++) {
			while (data[r].length < columns.length) data[r].push('');
			if (data[r].length > columns.length) data[r] = data[r].slice(0, columns.length);
		}
		sheetData = data.length ? data : Array.from({ length: rowCount }, () => Array.from({ length: columns.length }, () => ''));
		rowCount = sheetData.length || 1;
		return true;
	} catch (e) {
		console.warn('Failed to load state', e);
		return false;
	}
}

function initializeDefault() {
	columns = ["A","B","C","D","E","F","G","H","I"];
	rowCount = 9;
	sheetData = Array.from({ length: rowCount }, () => Array.from({ length: columns.length }, () => ''));
}

// Basic log to confirm selections and show sheet data
console.log({ container, cellDisplay, exportBtn, excelImportBtn, sheet });
console.log(sheetData);

// Selected cell state
let selectedCell = { rowIndex: null, colIndex: null };
let activeWrapper = null;
let activeColHeader = null;
let activeRowHeader = null;

/**
 * Select a cell: update selection state, display label, apply active styles,
 * and refresh header highlights.
 * @param {number} rowIndex
 * @param {number} colIndex
 * @param {HTMLElement} wrapperEl
 */
function setSelectedCell(rowIndex, colIndex, wrapperEl) {
	// update selection state
	selectedCell.rowIndex = rowIndex;
	selectedCell.colIndex = colIndex;

	// update the top display (e.g., "Cell: C1"). Guard against invalid indices.
	if (typeof colIndex === 'number' && typeof rowIndex === 'number') {
		const label = `${columns[colIndex]}${rowIndex + 1}`;
		if (cellDisplay) cellDisplay.textContent = `Cell: ${label}`;
	}

	// remove previous active style and apply to the new wrapper
	if (activeWrapper && activeWrapper !== wrapperEl) {
		activeWrapper.classList.remove('active-cell');
	}
	if (wrapperEl) {
		wrapperEl.classList.add('active-cell');
		activeWrapper = wrapperEl;
	}

	// refresh header highlights to match current selection
	updateHeaderHighlights();
}

/**
 * Highlight the active column header and row header based on `selectedCell`.
 * Removes previous highlights before applying new ones.
 */
function updateHeaderHighlights() {
	// remove previous header highlights
	if (activeColHeader) activeColHeader.classList.remove('active-header');
	if (activeRowHeader) activeRowHeader.classList.remove('active-header');

	const { rowIndex, colIndex } = selectedCell;
	// nothing to highlight if selection is empty
	if (colIndex == null || rowIndex == null) return;

	const newCol = document.querySelector(`.col-header[data-col="${colIndex}"]`);
	const newRow = document.querySelector(`.row-header[data-row="${rowIndex}"]`);

	if (newCol) {
		newCol.classList.add('active-header');
		activeColHeader = newCol;
	}
	if (newRow) {
		newRow.classList.add('active-header');
		activeRowHeader = newRow;
	}
}

// Render the sheet grid into the DOM using CSS Grid
function renderSheetGrid() {
	// clear existing
	sheet.innerHTML = '';

	const grid = document.createElement('div');
	grid.className = 'sheet-grid';
	// adjust columns dynamically so grid matches current column count
	grid.style.gridTemplateColumns = `64px repeat(${columns.length}, minmax(100px,1fr))`;
	// set a minimum width so horizontal scrollbar appears when many columns exist
	const estimatedWidth = 64 + columns.length * 110; // 110px per column approx
	grid.style.minWidth = estimatedWidth + 'px';

	// Corner cell (top-left)
	const corner = document.createElement('div');
	corner.className = 'corner';
	grid.appendChild(corner);

	// Column headers A..I
	for (let c = 0; c < columns.length; c++) {
		const header = document.createElement('div');
		header.className = 'col-header';
		header.dataset.col = String(c);
		header.textContent = columns[c];
		grid.appendChild(header);
	}

	// Rows: each row has a row header then cells
	for (let r = 0; r < rowCount; r++) {
		// Row header (1-based label)
		const rowHeader = document.createElement('div');
		rowHeader.className = 'row-header';
		rowHeader.dataset.row = String(r);
		rowHeader.textContent = String(r + 1);
		grid.appendChild(rowHeader);

		// Cells
		for (let c = 0; c < columns.length; c++) {
			const cellWrapper = document.createElement('div');
			cellWrapper.className = 'cell-wrapper';

			const input = document.createElement('input');
			input.type = 'text';
			input.className = 'cell-input';
			// Preserve falsy values like 0 by using nullish coalescing
			input.value = sheetData[r][c] ?? '';
			input.dataset.row = String(r);
			input.dataset.col = String(c);

			// Handle click to select cell
			input.addEventListener('click', (e) => {
				setSelectedCell(r, c, cellWrapper);
			});

			// Ensure keyboard focus also marks the cell as selected
			input.addEventListener('focus', (e) => {
				setSelectedCell(r, c, cellWrapper);
			});

			// Update sheetData on user input
			input.addEventListener('input', (e) => {
				sheetData[r][c] = e.target.value;
				console.log(sheetData);
				saveState();
			});

			// Handle Enter key: move to next row in same column
			input.addEventListener('keydown', (e) => {
				if (e.key === 'Enter') {
					e.preventDefault();
					const nextRow = r + 1;
					if (nextRow < rowCount) {
						// Find and focus the input in next row, same column
						const nextInput = document.querySelector(
							`.cell-input[data-row="${nextRow}"][data-col="${c}"]`
						);
						if (nextInput) nextInput.focus();
					}
				}
			});

			// If this cell is currently selected, mark it active after re-render
			if (selectedCell.rowIndex === r && selectedCell.colIndex === c) {
				cellWrapper.classList.add('active-cell');
				activeWrapper = cellWrapper;
			}

			cellWrapper.appendChild(input);
			grid.appendChild(cellWrapper);
		}
	}

	sheet.appendChild(grid);

	// After rendering, update header highlights for current selection
	updateHeaderHighlights();
}

// Initial render
// Try to load saved state; otherwise start with default
if (!loadState()) {
	// ensure defaults already set
	saveState();
}
renderSheetGrid();

// Helper: reset selection state
function resetSelection() {
	selectedCell.rowIndex = null;
	selectedCell.colIndex = null;
	if (activeWrapper) {
		activeWrapper.classList.remove('active-cell');
		activeWrapper = null;
	}
	if (activeColHeader) {
		activeColHeader.classList.remove('active-header');
		activeColHeader = null;
	}
	if (activeRowHeader) {
		activeRowHeader.classList.remove('active-header');
		activeRowHeader = null;
	}
	if (cellDisplay) cellDisplay.textContent = 'Cell: -';
}

// Excel export using SheetJS

// Excel export using SheetJS
if (exportBtn) {
	exportBtn.addEventListener('click', () => {
		// Log current data before download
		console.log(sheetData);

		// Build AOA with header row then data rows
		const aoa = [columns, ...sheetData];

		const ws = XLSX.utils.aoa_to_sheet(aoa);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

		XLSX.writeFile(wb, 'spreadsheet-data.xlsx');
	});
}

// Excel import
if (excelImportBtn) {
	excelImportBtn.addEventListener('click', () => {
		excelImportInput.click();
	});
}

if (excelImportInput) {
	excelImportInput.addEventListener('change', (e) => {
		const file = e.target.files[0];
		if (!file) return;
		
		const reader = new FileReader();
		reader.onload = (event) => {
			try {
				const data = new Uint8Array(event.target.result);
				const wb = XLSX.read(data, { type: 'array' });
				const ws = wb.Sheets[wb.SheetNames[0]];
				const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
				
				if (aoa.length < 1) {
					alert('Excel 파일이 비어있습니다.');
					return;
				}
				
				// First row is column names
				const newColumns = aoa[0].map((value, index) => String(value || colIndexToName(index)));
				const newSheetData = aoa.slice(1).map(row => {
					const normalizedRow = row.map(value => value == null ? '' : String(value));
					while (normalizedRow.length < newColumns.length) normalizedRow.push('');
					return normalizedRow.slice(0, newColumns.length);
				});
				
				// Validate and update
				if (newColumns.length > 0 && newSheetData.length > 0) {
					columns = newColumns;
					sheetData = newSheetData;
					rowCount = newSheetData.length;
					
					resetSelection();
					renderSheetGrid();
					saveState();
					alert('Excel 파일을 불러왔습니다!');
				} else {
					alert('유효한 데이터가 없습니다.');
				}
			} catch (error) {
				console.error('Excel import error:', error);
				alert('Excel 파일 읽기에 실패했습니다.');
			}
		};
		reader.readAsArrayBuffer(file);
		
		// Reset input so same file can be selected again
		excelImportInput.value = '';
	});
}

// Column name helper (0 -> A, 25-> Z, 26 -> AA)
function colIndexToName(index) {
	let name = '';
	let i = index;
	while (i >= 0) {
		name = String.fromCharCode((i % 26) + 65) + name;
		i = Math.floor(i / 26) - 1;
	}
	return name;
}

// Button elements
const addRowBtn = document.getElementById('addRowBtn');
const delRowBtn = document.getElementById('delRowBtn');
const addColBtn = document.getElementById('addColBtn');
const delColBtn = document.getElementById('delColBtn');
const resetBtn = document.getElementById('resetBtn');

function addRow() {
	const newRow = Array.from({ length: columns.length }, () => '');
	sheetData.push(newRow);
	rowCount += 1;
	renderSheetGrid();
	saveState();
}

function deleteRow() {
	if (rowCount <= 1) return;
	sheetData.pop();
	rowCount -= 1;
	// reset selection if it was in removed row
	if (selectedCell.rowIndex != null && selectedCell.rowIndex >= rowCount) {
		resetSelection();
	}
	renderSheetGrid();
	saveState();
}

function addColumn() {
	const newIndex = columns.length;
	const name = colIndexToName(newIndex);
	columns.push(name);
	for (let r = 0; r < rowCount; r++) sheetData[r].push('');
	renderSheetGrid();
	saveState();
}

function deleteColumn() {
	if (columns.length <= 1) return;
	columns.pop();
	for (let r = 0; r < rowCount; r++) sheetData[r].pop();
	// reset selection if it was in removed column
	if (selectedCell.colIndex != null && selectedCell.colIndex >= columns.length) {
		resetSelection();
	}
	renderSheetGrid();
	saveState();
}

if (addRowBtn) addRowBtn.addEventListener('click', addRow);
if (delRowBtn) delRowBtn.addEventListener('click', deleteRow);
if (addColBtn) addColBtn.addEventListener('click', addColumn);
if (delColBtn) delColBtn.addEventListener('click', deleteColumn);
if (resetBtn) resetBtn.addEventListener('click', () => {
	localStorage.removeItem(STORAGE_KEY);
	initializeDefault();
	resetSelection();
	renderSheetGrid();
});

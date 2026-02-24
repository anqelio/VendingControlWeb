document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const dropArea = document.getElementById('dropArea');
    const uploadBtn = document.getElementById('uploadBtn');
    const resetBtn = document.getElementById('resetBtn');
    const fileName = document.getElementById('fileName');
    const selectedFile = document.getElementById('selectedFile');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const validationResults = document.getElementById('validationResults');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    const errorList = document.getElementById('errorList');

    let selectedFileData = null;

    fileInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    dropArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        dropArea.classList.add('drag-over');
    });

    dropArea.addEventListener('dragleave', function() {
        dropArea.classList.remove('drag-over');
    });

    dropArea.addEventListener('drop', function(e) {
        e.preventDefault();
        dropArea.classList.remove('drag-over');
        
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    uploadBtn.addEventListener('click', function() {
        if (selectedFileData) {
            uploadFile(selectedFileData);
        }
    });

    resetBtn.addEventListener('click', function() {
        fileInput.value = '';
        selectedFileData = null;
        fileName.textContent = '';
        selectedFile.classList.remove('show');
        uploadBtn.disabled = true;
        validationResults.classList.remove('show');
        loadingIndicator.classList.remove('show');
    });

function handleFile(file) {
        if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.csv')) {
            alert('Пожалуйста, выберите файл .xlsx или .csv');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alert('Файл слишком большой. Максимальный размер: 10MB');
            return;
        }

        selectedFileData = file;
        fileName.textContent = file.name;
        selectedFile.classList.add('show');
        uploadBtn.disabled = false;

        validationResults.classList.remove('show');
    }

    async function uploadFile(file) {
    loadingIndicator.classList.add('show');
    uploadBtn.disabled = true;
    validationResults.classList.remove('show');

    const text = await readFileAsText(file);
    const lines = text.split('\n').filter(line => line.trim() !== '');
    console.log(convertingCSVToJSON(lines))
}

    function readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Ошибка чтения файла'));
            reader.readAsText(file);
        });
    }

    let isSuccess = false

    function convertingCSVToJSON(csv) {
        csvString = String(csv)
        const lines = csvString.trim().split('\r').filter(line => line.trim() !== '');
        const headers = lines[0].split(';')
        const jsonData = []
        for (let i = 1; i < lines.length; i++) {
            const currentLine = lines[i].split(';');
            const jsonObject = {
                "model": currentLine[1] || "",
                "payment_type": parseInt(currentLine[2]) || 0,
                "total_revenue": parseFloat(currentLine[3]) || 0,
                "serial_number": parseInt(currentLine[4]) || 0,
                "inventory_number": parseInt(currentLine[5]) || 0,
                "producer": currentLine[6] || "",
                "production_date": currentLine[7] || "",
                "commission_date": currentLine[8] || "",
                "last_verification_date": currentLine[9] || "",
                "verification_interval_months": parseInt(currentLine[10]) || 0,
                "resource_hours": parseInt(currentLine[11]) || 0,
                "next_verification_date": currentLine[12] || "",
                "status_id": parseInt(currentLine[13]) || 0,
                "production_country": currentLine[14] || "",
                "inventory_date": currentLine[15] || "",
                "verification_employee_id": parseInt(currentLine[16]) || 0,
                "change": parseInt(currentLine[17]) || 0,
                "name_machine": currentLine[18] || "",
                "address": currentLine[19] || "",
                "coordinates": currentLine[20] || "",
                "opening_hours": currentLine[21] || "",
                "notes": currentLine[22] || "",
                "time_zone": parseInt(currentLine[23]) || 0,
                "service_priority": parseInt(currentLine[24]) || 0,
                "operating_mode": parseInt(currentLine[25]) || 0
        };
            jsonData.push(jsonObject);
        }
        
        for (let i = 0; i < jsonData.length; i++){
            loadJSON(jsonData[i])
        }
    }

    function showSuccess() {
        loadingIndicator.classList.remove('show');
        validationResults.classList.add('show');
        successMessage.style.display = 'block';
        errorMessage.style.display = 'none';
        errorList.innerHTML = '';
    }

    async function loadJSON(jsonData) {
        const response = await fetch('http://127.0.0.1:8001/vending_machines', {
            method: 'POST',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(jsonData)
        })

        if(response.ok) {
            isSuccess=true
            showSuccess()
            return await response.json()
        } else {
            const errorData = await response.json()
            showErrors(response, errorData)
        }

    function showErrors(response, errorData) {
        loadingIndicator.classList.remove('show');
        validationResults.classList.add('show');
        successMessage.style.display = 'none';
        errorMessage.style.display = 'block';
        errorList.innerHTML = '';

        const status = `${response.status} - ${response.statusText}`
        const errorMessageText = JSON.stringify(errorData)

        const errors = [
            {
                'status': status,
                'error': errorMessageText
            }
        ];

        errors.forEach(function(error) {
            const errorItem = document.createElement('div');
            errorItem.className = 'error-item';
            errorItem.innerHTML = `
                <div class="error">Ошибка - ${error.error}"</div>
                <div class="error-status" style="color: red; font-size: 16px;">Статус - ${error.status}</div>
            `;
            errorList.appendChild(errorItem);
        });
    }

    uploadBtn.disabled = true;
    }})
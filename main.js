(function () {
    const STORAGE_KEY = "BOOKSHELF_APPS_DATA";
    let books = [];
    
    // Variabel DOM disesuaikan dengan ID HTML yang sudah Anda sediakan
    const inCompleteBookShelf = document.getElementById("incompleteBookList");
    const completeBookShelf = document.getElementById("completeBookList");
    const bookForm = document.getElementById('bookForm');
    const searchForm = document.getElementById('searchBook');
    const searchBookTitleInput = document.getElementById('searchBookTitle');
    
    // ID disesuaikan: bookFormIsComplete dan bookFormSubmit sudah benar
    const isCompleteCheckbox = document.getElementById('bookFormIsComplete');
    const submitSpan = document.querySelector('#bookFormSubmit span');
    
    const editModal = document.getElementById('editModal');
    const editBookForm = document.getElementById('editBookForm');
    const closeModalButton = document.getElementById('closeModalButton');

    function isStorageExists() {
        if (typeof Storage === 'undefined') {
            console.error("Browser anda tidak mendukung local storage");
            return false;
        }
        return true;
    }

    function generateId() {
        return +new Date();
    }

    function generateBookObject(id, title, author, year, isComplete) {
        return {
            id,
            title,
            author,
            year,
            isComplete,
        };
    }

    function saveData() {
        if (isStorageExists()) {
            const parsed = JSON.stringify(books);
            localStorage.setItem(STORAGE_KEY, parsed);
            renderBooks(); 
        }
    }

    function loadDataFromStorage() {
        if (isStorageExists()) {
            const serializedData = localStorage.getItem(STORAGE_KEY);
            let data = JSON.parse(serializedData);
            
            if (data !== null) {
                books = data.map(book => generateBookObject(
                    book.id, 
                    book.title, 
                    book.author, 
                    book.year, 
                    book.isComplete
                ));
            }
            renderBooks(); 
        }
    }

    // Perbaikan: Menggunakan ID sesuai HTML: bookFormTitle, bookFormAuthor, bookFormYear
    function addBook() {
        const title = document.getElementById("bookFormTitle").value;
        const author = document.getElementById("bookFormAuthor").value;
        const year = Number(document.getElementById("bookFormYear").value); 
        const isComplete = document.getElementById("bookFormIsComplete").checked;

        const id = generateId();
        const bookObject = generateBookObject(id, title, author, year, isComplete);
        books.push(bookObject);

        saveData();
        bookForm.reset();
        console.log("Buku berhasil ditambahkan:", bookObject);
    }

    function toggleBookStatus(bookId) {
        const bookIndex = books.findIndex((book) => book.id === bookId);
        
        if (bookIndex !== -1) {
            books[bookIndex].isComplete = !books[bookIndex].isComplete;
            saveData();
            console.log(`Status buku ID ${bookId} diubah.`);
        }
    }

    function deleteBook(bookId) {
        const bookIndex = books.findIndex((book) => book.id === bookId);

        if (bookIndex !== -1) {
            if (window.confirm("Apakah anda yakin ingin menghapus buku ini?")) {
                books.splice(bookIndex, 1);
                saveData();
                console.log("Buku berhasil dihapus.");
            }
        }
    }

    function updateBook() {
        const bookId = document.getElementById('editBookId').value;
        
        const bookIndex = books.findIndex(book => book.id.toString() === bookId.toString()); 

        if (bookIndex !== -1) {
            const newTitle = document.getElementById('editBookTitle').value;
            const newAuthor = document.getElementById('editBookAuthor').value;
            const newYear = Number(document.getElementById('editBookYear').value);
            const newIsComplete = document.getElementById('editBookIsComplete').checked;

            books[bookIndex] = {
                ...books[bookIndex],
                title: newTitle,
                author: newAuthor,
                year: newYear,
                isComplete: newIsComplete 
            };
            
            saveData();
            closeModal();
            console.log(`Buku dengan ID ${bookId} berhasil diperbarui.`);
        } else {
            console.error('Gagal menemukan buku untuk diperbarui.');
        }
    }

    function searchBooks() {
        const searchTerm = searchBookTitleInput.value.toLowerCase().trim();
        
        if (searchTerm === "") {
            renderBooks(books);
            return;
        }

        const searchResult = books.filter((book) =>
            book.title.toLowerCase().includes(searchTerm)
        );

        renderBooks(searchResult);
    }

    function createBookElement(bookObject) {
        const { id, title, author, year, isComplete } = bookObject;

        const bookItem = document.createElement('div');
        bookItem.setAttribute('data-bookid', id);
        bookItem.setAttribute('data-testid', 'bookItem');
        bookItem.classList.add('book-item');

        const titleElement = document.createElement('h3');
        titleElement.setAttribute('data-testid', 'bookItemTitle');
        titleElement.innerText = title;

        const authorElement = document.createElement('p');
        authorElement.setAttribute('data-testid', 'bookItemAuthor');
        authorElement.innerText = `Penulis: ${author}`;

        const yearElement = document.createElement('p');
        yearElement.setAttribute('data-testid', 'bookItemYear');
        yearElement.innerText = `Tahun: ${year}`;

        const actionContainer = document.createElement('div');
        actionContainer.classList.add('action-container');

        const completeButton = document.createElement('button');
        completeButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
        completeButton.innerText = isComplete ? 'Belum Selesai Dibaca' : 'Selesai Dibaca';
        completeButton.classList.add('btn', 'btn-toggle');
        completeButton.addEventListener('click', () => {
            toggleBookStatus(id);
        });

        const deleteButton = document.createElement('button');
        deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
        deleteButton.innerText = 'Hapus Buku';
        deleteButton.classList.add('btn', 'btn-delete');
        deleteButton.addEventListener('click', () => {
            deleteBook(id);
        });

        const editButton = document.createElement('button');
        editButton.setAttribute('data-testid', 'bookItemEditButton');
        editButton.innerText = 'Edit Buku';
        editButton.classList.add('btn', 'btn-edit');
        editButton.addEventListener('click', () => {
            showEditForm(id); 
        });

        actionContainer.append(completeButton, deleteButton, editButton);
        bookItem.append(titleElement, authorElement, yearElement, actionContainer);
        return bookItem;
    }

    function renderBooks(booksList = books) {
        inCompleteBookShelf.innerHTML = "";
        completeBookShelf.innerHTML = "";

        for (const book of booksList) {
            const bookElement = createBookElement(book);
            if (book.isComplete) {
                completeBookShelf.append(bookElement);
            } else {
                inCompleteBookShelf.append(bookElement);
            }
        }
    }

    function showEditForm(bookId) {
        const bookToEdit = books.find(book => book.id === bookId);

        if (!bookToEdit) {
            console.error('Buku tidak ditemukan.');
            return;
        }

        document.getElementById('editBookId').value = bookToEdit.id;
        document.getElementById('editBookTitle').value = bookToEdit.title;
        document.getElementById('editBookAuthor').value = bookToEdit.author;
        document.getElementById('editBookYear').value = bookToEdit.year;
        document.getElementById('editBookIsComplete').checked = bookToEdit.isComplete;

        editModal.style.display = 'block';
    }

    function closeModal() {
        editModal.style.display = 'none';
        editBookForm.reset();
    }

    document.addEventListener('DOMContentLoaded', () => {
        loadDataFromStorage(); 

        bookForm.addEventListener('submit', (event) => {
            event.preventDefault(); 
            addBook();
        });

        isCompleteCheckbox.addEventListener('change', () => {
            submitSpan.innerText = isCompleteCheckbox.checked ? 'Selesai dibaca' : 'Belum selesai dibaca';
        });
        isCompleteCheckbox.dispatchEvent(new Event('change')); 

        searchForm.addEventListener('submit', (event) => {
            event.preventDefault();
            searchBooks();
        });
        searchBookTitleInput.addEventListener('keyup', searchBooks);

        editBookForm.addEventListener('submit', (event) => {
            event.preventDefault();
            updateBook();
        });

        closeModalButton.addEventListener('click', closeModal);

        window.addEventListener('click', (event) => {
            if (event.target === editModal) {
                closeModal();
            }
        });
    });

})();
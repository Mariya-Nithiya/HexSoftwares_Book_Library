class BookLibrary {
    constructor() {
        this.books = JSON.parse(localStorage.getItem('bookLibrary')) || [];
        this.history = JSON.parse(localStorage.getItem('bookHistory')) || [];
        this.init();
    }

    init() {
        document.getElementById('bookForm').addEventListener('submit', (e) => this.addBook(e));
        document.getElementById('searchInput').addEventListener('input', (e) => this.searchBooks(e.target.value));
        document.getElementById('clearHistoryBtn').addEventListener('click', () => this.clearHistory());
        this.renderBooks();
        this.updateStats();
        this.renderHistory();
    }

    addBook(e) {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const author = document.getElementById('author').value;
        const genre = document.getElementById('genre').value;

        const book = {
            id: Date.now(),
            title, author, genre,
            status: 'available',
            addedDate: new Date().toLocaleDateString()
        };

        this.books.push(book);
        this.saveData();
        this.renderBooks();
        this.updateStats();
        e.target.reset();
    }

    toggleStatus(id) {
        const book = this.books.find(b => b.id === id);
        if (book) {
            const wasBorrowed = book.status === 'borrowed';
            book.status = wasBorrowed ? 'available' : 'borrowed';
            const action = wasBorrowed ? 'returned' : 'borrowed';

            this.history.unshift({
                bookTitle: book.title,
                action,
                date: new Date().toLocaleString()
            });

            this.saveData();
            this.renderBooks();
            this.updateStats();
            this.renderHistory();
        }
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all borrowing history? This action cannot be undone.')) {
            this.history = [];
            this.saveData();
            this.renderHistory();
        }
    }

    searchBooks(query) {
        const filtered = this.books.filter(book =>
            book.title.toLowerCase().includes(query.toLowerCase()) ||
            book.author.toLowerCase().includes(query.toLowerCase()) ||
            book.genre.toLowerCase().includes(query.toLowerCase())
        );
        this.renderBooks(filtered);
    }

    renderBooks(booksToRender = this.books) {
        const grid = document.getElementById('booksGrid');
        if (booksToRender.length === 0) {
            grid.innerHTML = '<p>No books match your search. Try adjusting your search terms!</p>';
            return;
        }

        grid.innerHTML = booksToRender.map(book => `
            <div class="book-card">
                <div class="book-title">${book.title}</div>
                <div class="book-author">by ${book.author}</div>
                <div class="book-genre">${book.genre}</div>
                <div class="book-status">
                    <span class="status-${book.status}"><i class="fas fa-circle"></i> ${book.status.toUpperCase()}</span>
                    <button class="action-btn btn-${book.status}" onclick="library.toggleStatus(${book.id})">
                        ${book.status === 'available' ? '<i class="fas fa-hand-holding-heart"></i> Borrow' : '<i class="fas fa-undo"></i> Return'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderHistory() {
        const historyList = document.getElementById('historyList');
        if (this.history.length === 0) {
            historyList.innerHTML = '<div class="history-empty"><i class="fas fa-history" style="font-size: 3em; color: #dee2e6; margin-bottom: 15px;"></i><p>No borrowing history yet. Borrow some books to see activity here!</p></div>';
            return;
        }
        historyList.innerHTML = this.history.slice(0, 10).map(item => `
            <div class="history-item">
                <strong>${item.bookTitle}</strong> was ${item.action} on ${item.date}
            </div>
        `).join('');
    }

    updateStats() {
        const total = this.books.length;
        const borrowed = this.books.filter(b => b.status === 'borrowed').length;
        document.getElementById('totalBooks').textContent = total;
        document.getElementById('borrowedBooks').textContent = borrowed;
    }

    saveData() {
        localStorage.setItem('bookLibrary', JSON.stringify(this.books));
        localStorage.setItem('bookHistory', JSON.stringify(this.history));
    }
}

// Initialize the library app
const library = new BookLibrary();

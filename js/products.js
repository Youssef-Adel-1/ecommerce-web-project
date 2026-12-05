
const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');
const searchForm = document.querySelector('.search-bar');
const searchInput = document.getElementById('search-input');

let activeCategory = 'all';

function filterProducts() {
      const searchTerm = searchInput.value.trim().toLowerCase();

      productCards.forEach((card) => {
        const cardCategory = card.dataset.category;
        const title = card.querySelector('.title').textContent.toLowerCase();

        const matchesCategory = activeCategory === 'all' || cardCategory === activeCategory;
        const matchesSearch =
          searchTerm === '' ||
          title.includes(searchTerm) 
        card.classList.toggle('hidden', !(matchesCategory && matchesSearch));
});
}

filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        activeCategory = button.dataset.filter;

        filterButtons.forEach((btn) => btn.classList.remove('active'));
        button.classList.add('active');

        filterProducts();
      });
    });

    searchForm.addEventListener('submit', (event) => {
      event.preventDefault(); // Prevents page reload on form submit
      filterProducts();
    });

searchInput.addEventListener('input', filterProducts);
  
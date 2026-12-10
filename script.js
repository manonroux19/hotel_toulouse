document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');

  if (navToggle && nav) {
    navToggle.setAttribute('aria-controls', 'site-navigation');
    nav.id = 'site-navigation';
    let activePageLabel = '';

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const currentLink = Array.from(nav.querySelectorAll('a')).find((link) => {
      return link.getAttribute('href') === currentPage;
    });

    if (currentLink) {
      currentLink.setAttribute('aria-current', 'page');
      navToggle.classList.add('has-active-page');
      activePageLabel = `. Page actuelle : ${currentLink.textContent.trim()}`;
    }

    const updateToggleLabel = (isOpen) => {
      navToggle.setAttribute('aria-label', `${isOpen ? 'Fermer' : 'Ouvrir'} le menu${activePageLabel}`);
    };

    const closeMenu = () => {
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      updateToggleLabel(false);
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      nav.classList.toggle('open', !isOpen);
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      updateToggleLabel(!isOpen);
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !navToggle.contains(event.target)) closeMenu();
    });
  }

  const yearNode = document.getElementById('year');
  if (yearNode) {
    yearNode.textContent = new Date().getFullYear();
  }

  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    const typeSelect = document.getElementById('booking-type');
    const choicePanels = bookingForm.querySelectorAll('[data-booking-choice]');
    const arrivalInput = document.getElementById('arrival');
    const departureInput = document.getElementById('departure');
    const guestCountText = document.getElementById('guest-count-text');
    const guestCountInput = document.getElementById('guest-count');
    const roomCountLabel = document.getElementById('room-count-label');
    const roomCountInput = document.getElementById('room-count');
    const status = document.getElementById('booking-status');
    const formatDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });
    const asLocalDate = (date) => {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };
    arrivalInput.min = asLocalDate(new Date());

    const updateDepartureMin = () => {
      if (!arrivalInput.value) return;
      const [year, month, day] = arrivalInput.value.split('-').map(Number);
      const minimumDeparture = new Date(year, month - 1, day + 1);
      departureInput.min = asLocalDate(minimumDeparture);
      if (departureInput.value && departureInput.value < departureInput.min) {
        departureInput.value = departureInput.min;
      }
    };

    const updateBookingType = () => {
      const isMeeting = typeSelect.value === 'meeting';
      choicePanels.forEach((panel) => {
        const isVisible = panel.dataset.bookingChoice === typeSelect.value;
        panel.hidden = !isVisible;
        panel.querySelector('select').disabled = !isVisible;
      });
      guestCountText.textContent = isMeeting ? 'Nombre de participants' : 'Nombre de voyageurs';
      guestCountInput.max = isMeeting ? '20' : '6';
      if (Number(guestCountInput.value) > Number(guestCountInput.max)) {
        guestCountInput.value = guestCountInput.max;
      }
      roomCountLabel.hidden = isMeeting;
      roomCountInput.disabled = isMeeting;
      status.textContent = '';
    };

    arrivalInput.addEventListener('change', updateDepartureMin);
    typeSelect.addEventListener('change', updateBookingType);
    updateBookingType();

    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      updateDepartureMin();
      if (!bookingForm.reportValidity()) return;

      const formData = new FormData(bookingForm);
      const selectedType = formData.get('booking-type') === 'meeting' ? 'Salle de séminaire' : 'Chambre';
      const selectedUnit = formData.get('room-category') || formData.get('meeting-room');
      const checkIn = formatDate.format(new Date(`${formData.get('arrival')}T00:00:00`));
      const checkOut = formatDate.format(new Date(`${formData.get('departure')}T00:00:00`));
      status.textContent = `Demande simulée prête : ${selectedType} ${selectedUnit}, du ${checkIn} au ${checkOut}. Aucun paiement ni réservation réelle n'a été effectué.`;
      status.focus();
    });
  }
});

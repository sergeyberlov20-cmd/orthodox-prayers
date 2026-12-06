2023-10-14

Assistant: ```javascript
(function() {
    'use strict';

    const placesList = document.getElementById('places-list');
    const mapIframe = document.getElementById('map');
    const mapCaption = document.getElementById('map-caption');
    const mapLink = document.getElementById('map-link');
    const placesTotal = document.getElementById('places-total');
    const footerPlaces = document.getElementById('footer-places');

    function renderPlace(place) {
        const placeElement = document.createElement('div');
        placeElement.classList.add('place');
        placeElement.dataset.id = place.id;
        placeElement.setAttribute('tabindex', '0');
        placeElement.setAttribute('role', 'listitem');

        const titleElement = document.createElement('div');
        titleElement.classList.add('place__title');
        titleElement.textContent = place.title;

        const cityElement = document.createElement('div');
        cityElement.classList.add('place__city');
        cityElement.textContent = place.city;

        const textElement = document.createElement('p');
        textElement.classList.add('place__text');
        textElement.textContent = place.text.slice(0, 160) + '…';

        placeElement.appendChild(titleElement);
        placeElement.appendChild(cityElement);
        placeElement.appendChild(textElement);

        return placeElement;
    }

    function updateMap(place) {
        mapIframe.src = `https://yandex.ru/map-widget/v1/?ll=${place.lon}%2C${place.lat}&z=12&pt=${place.lon},${place.lat},pm2gnm`;
        mapCaption.textContent = `«${place.title}» · ${place.city}`;
        mapLink.href = `https://yandex.ru/maps/?pt=${place.lon},${place.lat}&z=12&l=map`;
        mapLink.textContent = 'Маршрут: ' + place.title;
    }

    function setActivePlace(placeElement) {
        const activePlace = placesList.querySelector('.active');
        if (activePlace) {
            activePlace.classList.remove('active');
        }
        placeElement.classList.add('active');
    }

    function handlePlaceClick(event) {
        const placeElement = event.target.closest('.place');
        if (!placeElement) return;

        setActivePlace(placeElement);
        const placeId = placeElement.dataset.id;
        const selectedPlace = window.PLACES.find(p => p.id === placeId);
        updateMap(selectedPlace);
        location.hash = 'place=' + placeId;
    }

    function handleHashChange() {
        const hashMatch = location.hash.match(/#place=([a-z0-9-]+)/);
        if (hashMatch) {
            const placeId = hashMatch[1];
            const selectedPlaceElement = placesList.querySelector(`.place[data-id="${placeId}"]`);
            if (selectedPlaceElement) {
                setActivePlace(selectedPlaceElement);
                const selectedPlace = window.PLACES.find(p => p.id === placeId);
                updateMap(selectedPlace);
            }
        }
    }

    function renderPlaces() {
        placesList.innerHTML = '';
        window.PLACES.forEach(place => {
            const placeElement = renderPlace(place);
            placesList.appendChild(placeElement);
        });

        if (placesTotal) {
            placesTotal.textContent = window.PLACES.length;
        }

        if (footerPlaces) {
            footerPlaces.textContent = window.PLACES.length;
        }
    }

    function init() {
        renderPlaces();
        placesList.addEventListener('click', handlePlaceClick);
        placesList.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                handlePlaceClick(event);
            }
        });
        window.addEventListener('hashchange', handleHashChange);

        const hashMatch = location.hash.match(/#place=([a-z0-9-]+)/);
        if (hashMatch) {
            handleHashChange();
        }
    }

    init();
})();
```
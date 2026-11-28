window.jsonTexts = {}; // Глобальный словарь

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('static/data/data.json');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        
        const contentMap = {
            'txt-video': 'video_descr',
            'txt-concept': 'story_concept',
            'txt-story': 'story_annotation',
            'txt-tech': 'tech_description',
            'txt-abilities': 'abilities_intro',
            'txt-anatomy': 'anatomy_main',
            'txt-map': 'map_comment',
            'txt-manifestation': 'manifestation_details',
            'txt-character': 'character_descr',
            'txt-psychic-ability': 'psychic_descr',
            'txt-physical-ability': 'physical_descr',
            'txt-item-ability': 'physical_item_descr',
            'txt-infectious-ability': 'infectious_descr',
            'txt-orlov-descr': 'orlov_descr',
            'txt-vyazemski-descr': 'vyazemski_descr',
            'txt-veselovski-descr': 'veselovski_descr',
            'txt-soboleva-descr': 'soboleva_descr',
            'txt-death-descr': 'death_descr'
        };
        
        for (const [elementId, jsonKey] of Object.entries(contentMap)) {
            if (data[jsonKey]) {
                // Сохраняем текст в общий словарь для модальных окон
                window.jsonTexts[elementId] = data[jsonKey];

                // Заполняем статический элемент на странице, если он есть
                const element = document.getElementById(elementId);
                if (element) {
                    element.innerHTML = data[jsonKey]; 
                }
            }
        }
        
        console.log('Текстовый контент успешно загружен из JSON');
        
    } catch (error) {
        console.warn('Не удалось загрузить JSON, используется статический HTML:', error.message);
    }
});
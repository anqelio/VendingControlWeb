document.addEventListener('DOMContentLoaded', function(){
    const burger = document.querySelector('.burger-menu')
    const list = document.querySelector('.list')
    
    burger.addEventListener('click', function(e){
        list.classList.toggle('active')
    })
    
    document.addEventListener('click', function(event){
        if (!list.contains(event.target) && !burger.contains(event.target)) {
            list.classList.remove('active')
        }
    })
})

document.addEventListener('DOMContentLoaded', function(){
    const btnChangeLanguage = document.querySelector('.change-language')
    const languages = document.querySelector('.languages')
    
    btnChangeLanguage.addEventListener('click', function(e){
        const isOpen = languages.getAttribute('data-open') === 'true';
        
        if (isOpen) {
            languages.style.display = 'none';
            languages.setAttribute('data-open', 'false');
        } else {
            languages.style.display = 'flex';
            languages.setAttribute('data-open', 'true');
        }
    })
})



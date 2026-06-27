const email = document.getElementsByClassName('box')[0];
const password = document.getElementById('box');
const form = document.getElementsByClassName('form')[0];
const errorElement = document.getElementById('error');

form.addEventListener('submit', (e) => {
    let message = [];

    if (email.value === '' || email.value == null) {
        message.push('Email is required');
    }

    if (password.value.length <= 6) {
        message.push('Password must be longer than 6 Characters');
    }

    if (message.length > 0) {
        e.preventDefault();
        errorElement.innerText = message.join(', ');
    }
    else {
        if (email.value === 'abc@gmail.com' && password.value === '1234567') {
            form.action = "../home/index.html";
            history.replaceState(null, null, "login.html");
        } else {
            e.preventDefault();
            errorElement.innerText = "Invalid Email or Password!";
        }
    }
});

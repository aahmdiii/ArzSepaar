$(document).ready(function () {
    for (const item of ['#pass', '#pass1', '#pass2']) {
        $(item).on('click', '.eyes-icon', function () {
            const icons = $(`${item} .eyes-icon`);
            switch ($(item).children('input').attr('type')) {
                case 'password': {
                    icons.children('.closed-eye').toggle();
                    icons.children('.opened-eye').toggle();
                    $(`${item} input`).attr('type', 'text');
                }
                    break;
                case 'text': {
                    icons.children('.opened-eye').toggle();
                    icons.children('.closed-eye').toggle();
                    $(`${item} input`).attr('type', 'password');
                }
                    break;
            }
        });
    }
});
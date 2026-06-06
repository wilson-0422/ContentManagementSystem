document.addEventListener('DOMContentLoaded', function () {
  var alertEls = document.querySelectorAll('.alert-dismissible')
  alertEls.forEach(function (el) {
    setTimeout(function () {
      var bsAlert = bootstrap.Alert.getOrCreateInstance(el)
      if (bsAlert) bsAlert.close()
    }, 5000)
  })

  var copyBtns = document.querySelectorAll('.copy-btn')
  copyBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = this.getAttribute('data-url')
      var fullUrl = window.location.origin + url
      navigator.clipboard
        .writeText(fullUrl)
        .then(function () {
          var origHtml = btn.innerHTML
          btn.innerHTML = '<i class="bi bi-check"></i>'
          setTimeout(function () {
            btn.innerHTML = origHtml
          }, 1500)
        })
        .catch(function () {
          var textarea = document.createElement('textarea')
          textarea.value = fullUrl
          document.body.appendChild(textarea)
          textarea.select()
          document.execCommand('copy')
          document.body.removeChild(textarea)
          var origHtml = btn.innerHTML
          btn.innerHTML = '<i class="bi bi-check"></i>'
          setTimeout(function () {
            btn.innerHTML = origHtml
          }, 1500)
        })
    })
  })

  var deleteForms = document.querySelectorAll('form[data-confirm]')
  deleteForms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (!confirm(form.getAttribute('data-confirm'))) {
        e.preventDefault()
      }
    })
  })
})

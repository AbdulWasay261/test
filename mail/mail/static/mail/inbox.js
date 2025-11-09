document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);
  const composeForm = document.querySelector('#compose-form');
  if (composeForm) {
      console.log('Compose form found, attaching submit event listener.'); // Log for form attachment
      composeForm.addEventListener('submit', send_email);
  } else {
      console.error('Compose form not found'); // Log if the form is not found
  }
  
  // By default, load the inbox
  load_mailbox('inbox');
  
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector("#email-detail-view").style.display = 'none';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}
function email_detail(id){
  fetch(`/emails/${id}`)
.then(response => response.json())
.then(email => {
    // Print email
    console.log(email);
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'none';
    document.querySelector("#email-detail-view").style.display = 'block';
    document.querySelector('#email-detail-view').innerHTML = `
    <ul class="list-group">
      <li class="list-group-item"><strong>From:</strong> ${email.sender}</li>
      <li class="list-group-item"><strong>To:</strong> ${email.recipients}</li>
      <li class="list-group-item"><strong>Subject:</strong> ${email.subject}</li>
      <li class="list-group-item"><strong>Timestamp:</strong> ${email.timestamp}</li>
      <li class="list-group-item">${email.body}</li>
    </ul>`
    if(!email.read){
      fetch(`/emails/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            read: true
        })
      })
    }
    const btn_archive = document.createElement("button")
    btn_archive.innerHTML=email.archive ? "Unarchive" : "Archive";
    btn_archive.className=email.archive ? "btn btn-success" : "btn btn-danger";
    btn_archive.addEventListener("click",function(){
      fetch(`/emails/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            archived:email.archive ? false : true
        })
      })
      .then(() => {load_mailbox('inbox')})
    })
    document.querySelector('#email-detail-view').append(btn_archive);
    const btn_reply = document.createElement("button")
    btn_reply.innerHTML="Reply";
    btn_reply.className= "btn btn-info" ;
    btn_reply.addEventListener("click",function(){
      compose_email()
      document.querySelector('#compose-recipients').value = email.sender;
      let subject = email.subject;
      if (!subject.startsWith("Re:")) {
        subject = "Re: " + email.subject;

        
    }
      document.querySelector('#compose-subject').value = subject;
      document.querySelector('#compose-body').value =  document.querySelector('#compose-body').value = `On ${email.timestamp} ${email.sender} wrote: ${email.body}`;

    });
    document.querySelector('#email-detail-view').append(btn_reply);




    
});

}

function load_mailbox(mailbox) {
  
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector("#email-detail-view").style.display = 'none';

  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;
  fetch(`/emails/${mailbox}`)
    .then(response => response.json())
    .then(emails => {
      emails.forEach(email => {
        // Create a container for each email
        const emailDiv = document.createElement('div');
        emailDiv.className = "list-group-item";

        // Populate the email content
        emailDiv.innerHTML = `
          <h6>Sender: ${email.sender}</h6>
          <h5>Subject: ${email.subject}</h5>
          <p>${email.timestamp}</p>
        `;
        emailDiv.addEventListener('click',()=> email_detail(email.id))

        // Set the color based on whether the email is read
        emailDiv.style.backgroundColor = email.read ? "#BEBEBE" : "white";

        // Append the email div to the emails-view
        document.querySelector('#emails-view').append(emailDiv);



  
});
});
}
function send_email(event) {
  event.preventDefault();
  
  // Store fields
  const recipient = document.querySelector('#compose-recipients').value;
  const subject = document.querySelector('#compose-subject').value;
  const body = document.querySelector('#compose-body').value;

  // Send data to backend
  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({
        recipients: recipient,
        subject: subject,
        body: body
    })
  })
  .then(response => response.json())
  .then(result => {
      // Print result
      console.log(result);
      load_mailbox('sent')
  });
}

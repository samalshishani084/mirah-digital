(function(){
  "use strict";
  var form=document.getElementById("briefForm");
  if(!form)return;
  var need=form.elements.need, questions=document.getElementById("serviceQuestions");
  var hint=document.getElementById("serviceQuestionHint"), url=document.getElementById("projectUrl");
  var goal=document.getElementById("projectGoal"), status=document.getElementById("formStatus");
  var submit=form.querySelector('[type="submit"]'), progress=document.getElementById("briefProgress");
  var step=document.getElementById("briefStep"), title=document.getElementById("briefReviewTitle");
  var summary=document.getElementById("briefReviewText"), review=document.getElementById("briefReview");
  var serviceCopy={
    "New website":{title:"Website Design & Development",hint:"What are you building, and what should the website help customers do?",url:"Do you have an existing website or reference?",goal:"What services should the website explain? What action should visitors take (call, book, request a quote)?"},
    "Improve an existing website":{title:"Website Improvement",hint:"Help us understand what is not working and what matters most.",url:"Your current website URL",goal:"What feels unclear, outdated, slow, or difficult for customers? What would you improve first?"},
    "Local SEO":{title:"Local SEO Foundations",hint:"Let's understand your service area and the customers you want to reach.",url:"Your current website (optional)",goal:"Which city or service areas do you cover? Which services should nearby customers find you for?"},
    "AI / workflow solution":{title:"AI & Workflow Solutions",hint:"Focus on repetitive work and the business outcome — not the technology.",url:"Website or existing tools (optional)",goal:"Which tasks take too much time? For example: lead triage, enquiry organization, follow-ups, or routing requests for human review."},
    "Brand & Digital Identity":{title:"Brand & Digital Identity",hint:"Tell us what your business should communicate and who it needs to reach.",url:"Existing website or brand reference (optional)",goal:"Who is your audience? What should customers feel or understand when they encounter your brand?"},
    "Website care and support":{title:"Website Care & Support",hint:"Tell us what you have today and what kind of ongoing support would help.",url:"Website to maintain",goal:"Which platform is your website built on? What updates, fixes, or support do you need?"}
  };
  function updateService(){
    var item=serviceCopy[need.value]||{title:"Project Discovery",hint:"A few details help us prepare a useful first conversation.",url:"Current website (optional)",goal:"What would you like to achieve?"};
    hint.textContent=item.hint;
    url.placeholder=item.url;
    goal.placeholder=item.goal;
    title.textContent=item.title;
    summary.textContent="We'll use your answers to prepare a focused first conversation.";
  }
  need.addEventListener("change",updateService);
  updateService();
  document.getElementById("editBrief").addEventListener("click",function(){
    form.elements.name.focus();
    form.elements.name.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
  });
  form.addEventListener("submit",async function(event){
    event.preventDefault();
    status.classList.remove("error");
    status.textContent="";
    if(!form.reportValidity())return;
    if(url.value.trim()){
      try{var parsed=new URL(url.value);if(!["http:","https:"].includes(parsed.protocol))throw new Error();}
      catch(_){url.setCustomValidity("Enter a complete website address beginning with https://");url.reportValidity();url.setCustomValidity("");return;}
    }
    var buttonLabel=submit.innerHTML;
    var raw=Object.fromEntries(new FormData(form).entries());
    var detailParts=[];
    if(raw.projectUrl)detailParts.push("Website / reference: "+raw.projectUrl);
    if(raw.projectGoal)detailParts.push("Project goals and service details: "+raw.projectGoal);
    if(raw.details)detailParts.push("Additional context: "+raw.details);
    var payload={name:raw.name,email:raw.email,business:raw.business,need:raw.need,details:detailParts.join("\n\n").slice(0,2000),website:raw.website};
    title.textContent=(serviceCopy[raw.need]||{}).title||raw.need;
    summary.textContent=detailParts.length?detailParts.join(" · ").slice(0,230):"We'll use your answers to prepare a focused first conversation.";
    progress.style.width="100%";step.textContent="READY TO SEND";
    status.style.display="block";status.textContent="Sending your project brief securely…";
    submit.disabled=true;submit.setAttribute("aria-busy","true");submit.textContent="Sending…";
    try{
      var response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
      var result=await response.json().catch(function(){return {};});
      if(!response.ok||!result.ok)throw new Error(result.error||"Your enquiry could not be sent right now.");
      status.textContent="Thank you — your project brief has been sent to MIRAH Digital. We'll review it and reply to your email.";
      form.reset();updateService();progress.style.width="50%";step.textContent="STEP 1 OF 2";
    }catch(error){
      status.classList.add("error");
      status.textContent=(error&&error.message)||"We couldn't send your brief. Please try again, or email info@mirahdigital.com.";
    }finally{
      submit.disabled=false;submit.removeAttribute("aria-busy");submit.innerHTML=buttonLabel;
    }
  });
})();

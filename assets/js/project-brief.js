(function(){
  "use strict";
  var form=document.getElementById("briefForm");
  if(!form)return;
  var need=form.elements.need, questions=document.getElementById("serviceQuestions");
  var hint=document.getElementById("serviceQuestionHint"), url=document.getElementById("projectUrl");
  var goal=document.getElementById("projectGoal"), status=document.getElementById("formStatus");
  var submit=document.getElementById("briefSubmit"), reviewButton=document.getElementById("reviewBrief");
  var progress=document.getElementById("briefProgress"), step=document.getElementById("briefStep");
  var title=document.getElementById("briefReviewTitle"), summary=document.getElementById("briefReviewText");
  var reviewScreen=document.getElementById("briefReviewScreen"), questionScreen=document.getElementById("briefQuestions");
  var serviceCopy={
    "New website":{title:"Website Design & Development",hint:"What are you building, and what should the website help customers do?",url:"Do you have an existing website or reference?",goal:"What services should the website explain? What action should visitors take (call, book, request a quote)?"},
    "Improve an existing website":{title:"Website Improvement",hint:"Help us understand what is not working and what matters most.",url:"Your current website URL",goal:"What feels unclear, outdated, slow, or difficult for customers? What would you improve first?"},
    "Local SEO":{title:"Local SEO Foundations",hint:"Let's understand your service area and the customers you want to reach.",url:"Your current website (optional)",goal:"Which city or service areas do you cover? Which services should nearby customers find you for?"},
    "AI / workflow solution":{title:"AI & Workflow Solutions",hint:"Focus on repetitive work and the business outcome — not the technology.",url:"Website or existing tools (optional)",goal:"Which tasks take too much time? For example: lead triage, enquiry organization, follow-ups, or routing requests for human review."},
    "Brand & Digital Identity":{title:"Brand & Digital Identity",hint:"Tell us what your business should communicate and whether this is a new identity or rebrand.",url:"Existing website or brand reference (optional)",goal:"Who is your audience? Do you need a logo redesign, color/typography system, or brand guidelines?"},
    "Print, Vinyl & 3D Production":{title:"Print, Vinyl & 3D Production",hint:"Tell us which physical items, quantities, and dimensions you have in mind so we can review suitability.",url:"Existing logo or brand reference (optional)",goal:"Which items do you need (business cards, flyers, menus, packaging, vinyl decals, or 3D-printed brand pieces)?"},
    "Website care and support":{title:"Website Care & Support",hint:"Tell us what you have today and what kind of ongoing support would help.",url:"Website to maintain",goal:"Which platform is your website built on? What updates, domain management, or support do you need?"},
    "Not sure yet":{title:"Project Discovery",hint:"A few details help us prepare a useful first conversation.",url:"Current website (optional)",goal:"What would you like to achieve?"}
  };
  function updateService(){
    var item=serviceCopy[need.value]||serviceCopy["Not sure yet"];
    hint.textContent=item.hint;url.placeholder=item.url;goal.placeholder=item.goal;
  }
  function validateBrief(){
    status.classList.remove("error");status.textContent="";
    if(!form.reportValidity())return false;
    if(url.value.trim()){
      try{var parsed=new URL(url.value);if(!["http:","https:"].includes(parsed.protocol))throw new Error();}
      catch(_){url.setCustomValidity("Enter a complete website address beginning with https://");url.reportValidity();url.setCustomValidity("");return false;}
    }
    return true;
  }
  function showQuestions(){
    questionScreen.hidden=false;reviewScreen.hidden=true;reviewButton.hidden=false;
    progress.style.width="50%";step.textContent="STEP 1 OF 2";
    reviewButton.focus();
  }
  need.addEventListener("change",updateService);updateService();
  document.addEventListener("click",function(event){
    var link=event.target.closest("[data-brief-service]");
    if(!link)return;
    var selected=link.getAttribute("data-brief-service");
    if(serviceCopy[selected]){
      need.value=selected;
      updateService();
      if(!reviewScreen.hidden){showQuestions();}
    }
  });
  reviewButton.addEventListener("click",function(){
    if(!validateBrief())return;
    var raw=Object.fromEntries(new FormData(form).entries()), parts=[];
    if(raw.projectUrl)parts.push("Website / reference: "+raw.projectUrl);
    if(raw.projectGoal)parts.push("Goals and service details: "+raw.projectGoal);
    if(raw.details)parts.push("Additional context: "+raw.details);
    title.textContent=(serviceCopy[raw.need]||serviceCopy["Not sure yet"]).title;
    summary.textContent=[
      "Business: "+raw.business,
      "Contact: "+raw.name+" · "+raw.email,
      parts.join(" · ")||"No additional project details provided."
    ].filter(Boolean).join(" | ");
    questionScreen.hidden=true;reviewButton.hidden=true;reviewScreen.hidden=false;
    progress.style.width="100%";step.textContent="STEP 2 OF 2";
    submit.focus();
  });
  document.getElementById("editBrief").addEventListener("click",showQuestions);
  form.addEventListener("submit",async function(event){
    event.preventDefault();
    if(reviewScreen.hidden){reviewButton.click();return;}
    if(!validateBrief())return;
    var buttonLabel=submit.innerHTML,raw=Object.fromEntries(new FormData(form).entries()),parts=[];
    if(raw.projectUrl)parts.push("Website / reference: "+raw.projectUrl);
    if(raw.projectGoal)parts.push("Project goals and service details: "+raw.projectGoal);
    if(raw.details)parts.push("Additional context: "+raw.details);
    var payload={name:raw.name,email:raw.email,business:raw.business,need:raw.need,details:parts.join("\n\n").slice(0,2000),website:raw.website};
    status.classList.remove("error");status.style.display="block";status.textContent="Sending your project brief securely…";
    submit.disabled=true;submit.setAttribute("aria-busy","true");submit.textContent="Sending…";
    try{
      var response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
      var result=await response.json().catch(function(){return {};});
      if(!response.ok||!result.ok)throw new Error(result.error||"Your enquiry could not be sent right now.");
      status.textContent="Thank you — your project brief has been sent to MIRAH Digital. We'll review it and reply to your email.";
      form.reset();updateService();showQuestions();progress.style.width="50%";step.textContent="STEP 1 OF 2";
    }catch(error){
      status.classList.add("error");status.textContent=(error&&error.message)||"We couldn't send your brief. Please try again, or email info@mirahdigital.com or sam@mirahdigital.com.";
    }finally{submit.disabled=false;submit.removeAttribute("aria-busy");submit.innerHTML=buttonLabel;}
  });
})();

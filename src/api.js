const API_URL = "http://localhost:5001/api/transcribe"; 

export const sendAudioToServer = async (base64Audio) => 
    {
         const res = await fetch(API_URL, {
         
            method: "POST", 
            
            headers: { 
                "Content-Type": "application/json", }, 
         
            body: JSON.stringify({ audio: base64Audio }), });
         
            return res.json();
         };
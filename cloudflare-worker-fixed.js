// src/index.js
function mapBirthdate(dateStr) {
  // Handle null/undefined/non-string
  if (typeof dateStr !== 'string') {
    return {
      birthdate_day: '',
      birthdate_month: '',
      birthdate_year: '',
    };
  }

  const trimmed = dateStr.trim();

  // Handle empty string
  if (!trimmed) {
    return {
      birthdate_day: '',
      birthdate_month: '',
      birthdate_year: '',
    };
  }

  // Expecting "MM-DD-YYYY"
  const [month, day, year] = trimmed.split('-');

  return {
    birthdate_day: day ? Number(day) : '',
    birthdate_month: month ? Number(month) : '',
    birthdate_year: year ? Number(year) : '',
  };
}

var index_default = {
  async fetch(request, env, ctx) {
    // CORS headers - define once and reuse
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, bhcbypass',
      'Access-Control-Max-Age': '86400',
    };

    // Handle OPTIONS preflight request
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // Handle POST request
    if (request.method === "POST") {
      try {
        const gleamPayload = await request.json();
        const fabricPayload = {
          autoSubscribe: true,
          email: gleamPayload?.email,
          values: {
            preferred_language: gleamPayload?.preferred_language ? 'en' : 'fr', // 'en' or 'fr'
            is_contractor: gleamPayload?.is_contractor?.toLowerCase() === 'yes' ? 1 : 0, // the contractor indicator, boolean 1/0
            loyaltyflag: gleamPayload?.loyaltyflag?.toLowerCase() === 'yes' ? 1 : 0, // the scene+ indicator, boolean 1/0
            source: 'Bumpgen_Win_Your_Purchase',
            firstname: gleamPayload?.firstname ?? '',
            lastname: gleamPayload?.lastname ?? '',
            postalcode: gleamPayload?.postalcode ?? '',
            mobilephone: gleamPayload?.mobilephone ?? '',
            consenttype: 'explicit',
            companyname: gleamPayload?.companyname ?? '', // optional
            ...mapBirthdate(gleamPayload?.dob)
          },
        };
        
        const contest = gleamPayload?.campaign?.name || "";
        const message = {
          gleam_payload: gleamPayload,
          fabric_payload: fabricPayload,
          contest
        };
        
        // Send to queue
        await env.FABRIC_QUEUE.send(JSON.stringify(message));
        console.info('fabric payload===', fabricPayload);
        
        // FIXED: Return response with CORS headers
        return new Response(JSON.stringify({
          success: true,
          message: "Queued!",
          data: message
        }), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders, // Include CORS headers in the response
          },
        });
      } catch (error) {
        // Error handling with CORS headers
        return new Response(JSON.stringify({
          success: false,
          error: error.message
        }), {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders, // Include CORS headers even in error responses
          },
        });
      }
    }

    // Handle other methods
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders, // Include CORS headers
    });
  }
};

export {
  index_default as default
};

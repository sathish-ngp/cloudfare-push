// Cloudflare Worker with proper CORS support
export default {
	async fetch(request, env, ctx) {
		// CORS headers configuration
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
		if (request.method === 'POST') {
			try {
				// Parse the incoming JSON data
				const data = await request.json();
				
				// Log the received data (for debugging)
				console.log('Received data:', data);

				// Your business logic here
				// For example, store to database, process data, etc.
				
				// Prepare response data
				const responseData = {
					success: true,
					message: 'Data received successfully',
					receivedData: data,
					timestamp: new Date().toISOString(),
				};

				// Return response with CORS headers
				return new Response(JSON.stringify(responseData), {
					status: 200,
					headers: {
						'Content-Type': 'application/json',
						...corsHeaders, // CRITICAL: Include CORS headers in the response
					},
				});
			} catch (error) {
				// Error response with CORS headers
				return new Response(
					JSON.stringify({
						success: false,
						error: error.message,
					}),
					{
						status: 500,
						headers: {
							'Content-Type': 'application/json',
							...corsHeaders, // CRITICAL: Include CORS headers even in error responses
						},
					}
				);
			}
		}

		// Handle other methods
		return new Response('Method not allowed', {
			status: 405,
			headers: corsHeaders,
		});
	},
};

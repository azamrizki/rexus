use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::welcome;

pub fn routes(route: &mut Router) {
    route.inertia("/", "Dashboard");
    route.inertia("/demo", "Demo");
    route.get("/welcome", welcome::show);
    route.inertia("/components", "components/Index");
    route.inertia("/auth/login", "auth/Login");

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}

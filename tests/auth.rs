use laravel::testing::prelude::*;

#[laravel::test]
async fn the_login_page_renders(app: Application) {
    app.get("/auth/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("auth/Login");
}

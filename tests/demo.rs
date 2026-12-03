use laravel::testing::prelude::*;

#[laravel::test]
async fn the_demo_dashboard_renders(app: Application) {
    app.get("/demo").await.assert_ok().assert_inertia().component("Demo");
}

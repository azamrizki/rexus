use laravel::testing::prelude::*;

#[laravel::test]
async fn the_components_showcase_renders(app: Application) {
    app.get("/components")
        .await
        .assert_ok()
        .assert_inertia()
        .component("components/Index");
}

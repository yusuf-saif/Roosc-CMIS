web: php artisan migrate --force && php artisan config:cache && php artisan route:cache && php artisan view:cache && php artisan serve --host=0.0.0.0 --port=${PORT:-8080}
worker: php artisan horizon
reverb: php artisan reverb:start --host=0.0.0.0 --port=${PORT:-8080}

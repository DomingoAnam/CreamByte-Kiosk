# How to run it
python automation/run_tests.py


# RUN THESE ON POWERSHELL

# Watch the browser while it runs
$env:CREAMBYTE_HEADED = "1"; python automation/run_tests.py

# Run only the login tests
python automation/run_tests.py -k login

# Same as the normal run, via npm
npm run test:e2e

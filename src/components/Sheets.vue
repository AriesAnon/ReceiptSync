<script setup>
    import { ref, onMounted } from 'vue';
    import { Button, InputText } from 'primevue';

    const title = ref();

    onMounted(() => {
        const savedToken = localStorage.getItem("google_auth_token")
        if (savedToken) {
            const { access_token } = JSON.parse(savedToken)
            window.gapi.client.setToken({ access_token })
            console.log("🔄 Restored token to gapi client.")
        }
    })

    function create(title, callback) {
        debugger
        try {
            window.gapi.client.sheets.spreadsheets.create({
            properties: {
                title: title,
            },
            }).then((response) => {
                if (callback) callback(response);
                console.log('Spreadsheet ID: ' + response.result.spreadsheetId);
            });
        } catch (err) {
            document.getElementById('content').innerText = err.message;
            return;
        }
    }
</script>

<template>
    <div>
        <Button
            @click="create(title)"
            id="create_spreadsheet"
            class="px-3 py-1 bg-blue-600 text-white rounded"
        >
            Create Spreadsheet
        </Button>

        <InputText v-model="title" placeholder="Title of the Spreadsheet: "/>
    </div>
</template>
